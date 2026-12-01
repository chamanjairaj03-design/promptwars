import express from 'express';
import { georeferencePixelToGround, evaluateAccuracy } from '../services/navicGeoreferencer.js';
import { runAgenticPlanner } from '../services/agenticPlanner.js';

export function createApiRouter(supabase) {
  const router = express.Router();

  /**
   * GET /api/missions
   * Returns all missions, detections, Chennai facilities, and AI response plans.
   */
  router.get('/missions', async (_req, res) => {
    try {
      const [missionsRes, detectionsRes, facilitiesRes, plansRes] = await Promise.all([
        supabase.from('missions').select('*').order('created_at', { ascending: false }),
        supabase.from('detections').select('*').order('detected_at', { ascending: false }),
        supabase.from('chennai_facilities').select('*').order('name', { ascending: true }),
        supabase.from('response_plans').select('*'),
      ]);

      if (missionsRes.error) throw missionsRes.error;
      if (detectionsRes.error) throw detectionsRes.error;
      if (facilitiesRes.error) throw facilitiesRes.error;
      if (plansRes.error) throw plansRes.error;

      res.json({
        missions: missionsRes.data || [],
        detections: detectionsRes.data || [],
        chennai_facilities: facilitiesRes.data || [],
        response_plans: plansRes.data || [],
      });
    } catch (err) {
      console.error('GET /api/missions error:', err);
      res.status(500).json({ error: err.message || 'Failed to fetch mission telemetry' });
    }
  });

  /**
   * POST /api/analyze-frame
   * Accepts a new detection + UAV NavIC metadata, runs navicGeoreferencer and agenticPlanner,
   * persists to Supabase, and returns the updated records.
   */
  router.post('/analyze-frame', async (req, res) => {
    try {
      const {
        mission_id,
        object_class = 'person',
        confidence = 0.93,
        bbox = { x: 310, y: 220, width: 52, height: 88 },
        pixel_coords,
        navic_coords = { lat: 12.9765, lon: 80.2212, alt: 88 },
        camera_metadata = {
          focal_length_mm: 24,
          pitch: -42,
          yaw: 115,
          roll: 0.8,
          sensor_width_mm: 36,
        },
      } = req.body || {};

      // Resolve mission_id if not supplied
      let targetMissionId = mission_id;
      if (!targetMissionId) {
        const { data: latestMission, error: mErr } = await supabase
          .from('missions')
          .select('id')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        if (mErr || !latestMission) {
          return res.status(400).json({ error: 'No active mission found' });
        }
        targetMissionId = latestMission.id;
      }

      const resolvedPixels = pixel_coords || {
        u: Math.round((bbox.x || 310) + (bbox.width || 50) / 2),
        v: Math.round((bbox.y || 220) + (bbox.height || 80) / 2),
      };

      // 1. Run NavIC pinhole camera georeferencing
      const geoResult = georeferencePixelToGround({
        pixel_coords: resolvedPixels,
        navic_coords,
        camera_metadata,
      });

      // 2. Insert detection into Supabase
      const newDetectionPayload = {
        mission_id: targetMissionId,
        object_class,
        confidence: Number(confidence),
        bbox,
        pixel_coords: resolvedPixels,
        navic_coords: {
          lat: geoResult.ground_coords.lat,
          lon: geoResult.ground_coords.lon,
          alt: Number(navic_coords.alt ?? 88),
        },
        camera_metadata,
        positional_error_m: geoResult.positional_error_m,
      };

      const { data: insertedDetection, error: detErr } = await supabase
        .from('detections')
        .insert(newDetectionPayload)
        .select()
        .single();

      if (detErr) throw detErr;

      // 3. Fetch Chennai facilities and run 3-step Agentic AI Planner
      const { data: facilities, error: facErr } = await supabase
        .from('chennai_facilities')
        .select('*');
      if (facErr) throw facErr;

      const planOutput = runAgenticPlanner({
        detection: insertedDetection,
        facilities: facilities || [],
      });

      const { data: insertedPlan, error: planErr } = await supabase
        .from('response_plans')
        .insert({
          mission_id: targetMissionId,
          detection_id: insertedDetection.id,
          priority: planOutput.priority,
          assigned_facility: planOutput.assigned_facility,
          route_status: planOutput.route_status,
          action_recommendation: planOutput.action_recommendation,
          ai_reasoning: planOutput.ai_reasoning,
        })
        .select()
        .single();

      if (planErr) throw planErr;

      // 4. Recompute mission mean_positional_error_m
      const { data: allDetections } = await supabase
        .from('detections')
        .select('positional_error_m')
        .eq('mission_id', targetMissionId);

      const accuracyReport = evaluateAccuracy(allDetections || []);
      await supabase
        .from('missions')
        .update({ mean_positional_error_m: accuracyReport.mean_error_m })
        .eq('id', targetMissionId);

      res.status(201).json({
        detection: insertedDetection,
        response_plan: insertedPlan,
        georeferencing: geoResult,
        accuracy_report: accuracyReport,
      });
    } catch (err) {
      console.error('POST /api/analyze-frame error:', err);
      res.status(500).json({ error: err.message || 'Frame analysis failed' });
    }
  });

  /**
   * GET /api/export/:missionId?format=geojson|csv
   * Exports mission detections as valid GeoJSON FeatureCollection or CSV.
   */
  router.get('/export/:missionId', async (req, res) => {
    try {
      const { missionId } = req.params;
      const format = String(req.query.format || 'geojson').toLowerCase();

      const { data: detections, error } = await supabase
        .from('detections')
        .select('*')
        .eq('mission_id', missionId)
        .order('detected_at', { ascending: false });

      if (error) throw error;
      const rows = detections || [];

      if (format === 'csv') {
        const headers = [
          'id',
          'mission_id',
          'object_class',
          'confidence',
          'bbox_x',
          'bbox_y',
          'bbox_width',
          'bbox_height',
          'navic_lat',
          'navic_lon',
          'navic_alt_m',
          'positional_error_m',
          'detected_at',
        ];
        const csvLines = [
          headers.join(','),
          ...rows.map((d) =>
            [
              d.id,
              d.mission_id,
              d.object_class,
              d.confidence,
              d.bbox?.x ?? '',
              d.bbox?.y ?? '',
              d.bbox?.width ?? '',
              d.bbox?.height ?? '',
              d.navic_coords?.lat ?? '',
              d.navic_coords?.lon ?? '',
              d.navic_coords?.alt ?? '',
              d.positional_error_m,
              d.detected_at,
            ].join(',')
          ),
        ];

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="geopulse-chennai-${missionId.slice(0, 8)}.csv"`
        );
        return res.send(csvLines.join('\n'));
      }

      // Default: GeoJSON FeatureCollection
      const featureCollection = {
        type: 'FeatureCollection',
        metadata: {
          mission_id: missionId,
          region: 'Chennai Metropolitan Region',
          positioning_system: 'Indian NavIC (IRNSS)',
          exported_at: new Date().toISOString(),
        },
        features: rows.map((d) => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [Number(d.navic_coords?.lon ?? 0), Number(d.navic_coords?.lat ?? 0)],
          },
          properties: {
            id: d.id,
            object_class: d.object_class,
            confidence: Number(d.confidence),
            bbox: d.bbox,
            pixel_coords: d.pixel_coords,
            navic_alt_m: Number(d.navic_coords?.alt ?? 0),
            positional_error_m: Number(d.positional_error_m),
            detected_at: d.detected_at,
          },
        })),
      };

      res.setHeader('Content-Type', 'application/geo+json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="geopulse-chennai-${missionId.slice(0, 8)}.geojson"`
      );
      return res.json(featureCollection);
    } catch (err) {
      console.error('GET /api/export error:', err);
      res.status(500).json({ error: err.message || 'Export failed' });
    }
  });

  /**
   * GET /api/accuracy-report/:missionId
   * Returns NavIC georeferencing accuracy metrics confirming mean_error <= 10m.
   */
  router.get('/accuracy-report/:missionId', async (req, res) => {
    try {
      const { missionId } = req.params;
      const { data: detections, error } = await supabase
        .from('detections')
        .select('id, object_class, navic_coords, positional_error_m, detected_at')
        .eq('mission_id', missionId);

      if (error) throw error;

      const report = evaluateAccuracy(detections || []);
      res.json({
        mission_id: missionId,
        ...report,
      });
    } catch (err) {
      console.error('GET /api/accuracy-report error:', err);
      res.status(500).json({ error: err.message || 'Accuracy report failed' });
    }
  });

  return router;
}
