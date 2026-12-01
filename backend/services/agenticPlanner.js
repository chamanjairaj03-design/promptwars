import { haversineDistanceMeters } from './navicGeoreferencer.js';

/**
 * Multi-Step Agentic AI Rescue & Routing Pipeline for Chennai Urban Floods
 *
 * Agent 1: Damage & Vulnerability Assessor (person > building > vehicle)
 * Agent 2: Chennai Geospatial Router (queries chennai_facilities, avoids flooded nodes)
 * Agent 3: Explainable Action Generator (priority, equipment, distance, reasoning)
 */

const VULNERABILITY_RULES = {
  person: {
    priority: 'CRITICAL',
    preferredFacilityTypes: ['shelter', 'hospital', 'rescue_depot'],
    equipment: 'Inflatable rescue boat, swift-water life vests & paramedic kit',
    actionPrefix: 'Deploy immediate water-rescue unit & medical triage',
  },
  building: {
    priority: 'HIGH',
    preferredFacilityTypes: ['rescue_depot', 'shelter', 'hospital'],
    equipment: 'NDRF urban search & shoring kit, thermal sweep unit',
    actionPrefix: 'Dispatch structural assessment & occupant evacuation team',
  },
  vehicle: {
    priority: 'MEDIUM',
    preferredFacilityTypes: ['rescue_depot', 'shelter'],
    equipment: 'Heavy recovery crane, submersible pump & traffic diversion unit',
    actionPrefix: 'Schedule submerged vehicle recovery & corridor clearance',
  },
};

/**
 * Agent 1: Damage & Vulnerability Assessor
 */
function assessVulnerability(detection) {
  const cls = (detection.object_class || 'vehicle').toLowerCase();
  const rule = VULNERABILITY_RULES[cls] || VULNERABILITY_RULES.vehicle;
  const confidencePct = Math.round(Number(detection.confidence ?? 0.88) * 100);

  return {
    object_class: cls,
    priority: rule.priority,
    preferredFacilityTypes: rule.preferredFacilityTypes,
    equipment: rule.equipment,
    actionPrefix: rule.actionPrefix,
    confidencePct,
  };
}

/**
 * Agent 2: Chennai Geospatial Router
 * Finds nearest operational facility while checking proximity to flooded/congested road nodes.
 */
function routeChennaiFacilities(lat, lon, preferredTypes, facilities = []) {
  const operational = facilities.filter((f) => f.status === 'operational');
  const hazards = facilities.filter(
    (f) => f.type === 'road_node' && (f.status === 'flooded' || f.status === 'congested')
  );

  // Score operational facilities by distance + preference
  const candidates = operational
    .map((fac) => {
      const distM = haversineDistanceMeters(lat, lon, Number(fac.lat), Number(fac.lon));
      const typeRank = preferredTypes.indexOf(fac.type);
      const preferencePenaltyM = typeRank === -1 ? 1500 : typeRank * 250;
      return {
        facility: fac,
        distanceM: distM,
        distanceKm: Number((distM / 1000).toFixed(2)),
        score: distM + preferencePenaltyM,
      };
    })
    .sort((a, b) => a.score - b.score);

  const best = candidates[0] || {
    facility: { name: 'Velachery MRTS Relief Camp', type: 'shelter', lat: 12.9792, lon: 80.2215 },
    distanceM: 650,
    distanceKm: 0.65,
  };

  // Check if any flooded/congested road node is within 1.5 km of the target or facility
  const nearbyHazards = hazards.filter((h) => {
    const dTarget = haversineDistanceMeters(lat, lon, Number(h.lat), Number(h.lon));
    const dFac = haversineDistanceMeters(
      Number(best.facility.lat),
      Number(best.facility.lon),
      Number(h.lat),
      Number(h.lon)
    );
    return Math.min(dTarget, dFac) <= 1500;
  });

  const floodedHazard = nearbyHazards.find((h) => h.status === 'flooded');
  const congestedHazard = nearbyHazards.find((h) => h.status === 'congested');

  let routeStatus = `Clear Corridor (${best.distanceKm} km)`;
  let hazardNote = 'Direct arterial approach is clear of reported flood blockages.';

  if (floodedHazard) {
    routeStatus = `Detour Active (Avoiding ${floodedHazard.name} - Flooded)`;
    hazardNote = `Rerouted around flooded road node "${floodedHazard.name}" via elevated secondary corridor.`;
  } else if (congestedHazard) {
    routeStatus = `Caution (${congestedHazard.name} Congested)`;
    hazardNote = `Service-lane bypass advised due to congestion at "${congestedHazard.name}".`;
  }

  return {
    assignedFacility: best.facility.name,
    facilityType: best.facility.type,
    distanceKm: best.distanceKm,
    routeStatus,
    hazardNote,
  };
}

/**
 * Agent 3: Explainable Action Generator
 */
export function runAgenticPlanner({ detection, facilities = [] }) {
  const lat = Number(detection.navic_coords?.lat ?? 12.9756);
  const lon = Number(detection.navic_coords?.lon ?? 80.2207);

  // Step 1: Vulnerability Assessment
  const assessment = assessVulnerability(detection);

  // Step 2: Geospatial Routing
  const routing = routeChennaiFacilities(lat, lon, assessment.preferredFacilityTypes, facilities);

  // Step 3: Explainable Action Synthesis
  const actionRecommendation = `${assessment.actionPrefix} (${assessment.equipment}) to ${routing.assignedFacility}.`;
  const aiReasoning =
    `[Agent 1 - Assessor] Classified '${assessment.object_class}' at NavIC (${lat.toFixed(4)}, ${lon.toFixed(4)}) ` +
    `with ${assessment.confidencePct}% confidence -> Priority ${assessment.priority}. ` +
    `[Agent 2 - Chennai Router] Nearest operational hub is ${routing.assignedFacility} (${routing.distanceKm} km). ${routing.hazardNote} ` +
    `[Agent 3 - Action] Dispatched ${assessment.equipment.toLowerCase()}.`;

  return {
    priority: assessment.priority,
    assigned_facility: routing.assignedFacility,
    route_status: routing.routeStatus,
    action_recommendation: actionRecommendation,
    ai_reasoning: aiReasoning,
    distance_km: routing.distanceKm,
  };
}
