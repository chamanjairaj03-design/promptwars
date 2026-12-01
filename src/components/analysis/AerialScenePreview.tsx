import React from 'react';
import { SampleMediaScene } from '../../types/disaster';

interface AerialScenePreviewProps {
  sceneId: SampleMediaScene['beforeSvgId'] | SampleMediaScene['afterSvgId'];
}

/**
 * Renders crisp schematic aerial/satellite/UAV imagery for built-in sample
 * benchmark scenes so before-and-after flood comparison and bounding-box
 * overlays work reliably offline without external image dependencies.
 */
export const AerialScenePreview: React.FC<AerialScenePreviewProps> = ({ sceneId }) => {
  const isFlooded = sceneId.endsWith('-flood');

  if (sceneId === 'suburban-pre' || sceneId === 'suburban-flood') {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full block bg-slate-800">
        {/* Base terrain */}
        <rect width="800" height="450" fill={isFlooded ? '#2C4A52' : '#4E6B48'} />
        {/* Road network */}
        <path d="M 0 280 L 800 220 L 800 295 L 0 355 Z" fill={isFlooded ? '#1E4D5C' : '#64748B'} />
        <path d="M 410 0 L 470 0 L 520 450 L 455 450 Z" fill={isFlooded ? '#1B4958' : '#475569'} />
        {/* Flood water plume */}
        {isFlooded && (
          <path
            d="M 350 175 C 460 155, 650 140, 800 185 L 800 450 L 320 450 C 290 360, 315 245, 350 175 Z"
            fill="#0E7490"
            fillOpacity="0.68"
          />
        )}
        {/* Residential building */}
        <rect x="145" y="82" width="195" height="128" rx="4" fill="#CBD5E1" stroke="#334155" strokeWidth="3" />
        <rect x="162" y="96" width="160" height="98" fill="#94A3B8" />
        {/* Stranded people silhouettes on roof in flooded scene */}
        {isFlooded && (
          <g fill="#FEF08A" stroke="#0F172A" strokeWidth="1.5">
            <circle cx="235" cy="138" r="7" />
            <circle cx="255" cy="144" r="7" />
            <circle cx="246" cy="158" r="7" />
          </g>
        )}
        {/* Secondary building */}
        <rect x="520" y="65" width="140" height="90" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
        {/* Delivery van */}
        <rect x="485" y="272" width="76" height="34" rx="5" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
        <rect x="542" y="276" width="15" height="26" rx="2" fill="#334155" />
        {/* Trees */}
        <circle cx="90" cy="120" r="24" fill="#365314" opacity="0.85" />
        <circle cx="110" cy="390" r="28" fill="#365314" opacity="0.85" />
        <circle cx="695" cy="110" r="22" fill="#365314" opacity="0.85" />
      </svg>
    );
  }

  if (sceneId === 'highway-pre' || sceneId === 'highway-flood') {
    return (
      <svg viewBox="0 0 800 450" className="w-full h-full block bg-slate-800">
        <rect width="800" height="450" fill={isFlooded ? '#3B4D3E' : '#57704B'} />
        {/* River / canal */}
        <path
          d={
            isFlooded
              ? 'M 250 0 C 310 150, 290 300, 360 450 L 540 450 C 480 290, 490 140, 420 0 Z'
              : 'M 330 0 C 360 150, 355 300, 390 450 L 455 450 C 425 290, 430 140, 395 0 Z'
          }
          fill="#0E7490"
          fillOpacity="0.82"
        />
        {/* Highway */}
        <rect x="0" y="195" width="800" height="72" fill="#475569" />
        <line x1="0" y1="231" x2="800" y2="231" stroke="#FBBF24" strokeDasharray="18 14" strokeWidth="3" />
        {/* Washed out bridge gap */}
        {isFlooded && (
          <path d="M 305 180 L 475 182 L 495 280 L 290 278 Z" fill="#0F4C5C" stroke="#EA580C" strokeWidth="3" />
        )}
        {/* Emergency van */}
        <rect x="125" y="218" width="70" height="28" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
        <rect x="125" y="227" width="70" height="7" fill="#F59E0B" />
        {/* Pedestrians on east bank */}
        {isFlooded && (
          <g fill="#FEF08A" stroke="#0F172A" strokeWidth="1.5">
            <circle cx="615" cy="198" r="7" />
            <circle cx="634" cy="204" r="7" />
          </g>
        )}
      </svg>
    );
  }

  // Satellite multispectral scene
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full block bg-slate-900">
      <rect width="800" height="450" fill="#3F5E45" />
      {/* Urban grid */}
      <g fill="#94A3B8" opacity="0.65">
        <rect x="520" y="110" width="55" height="45" />
        <rect x="590" y="115" width="70" height="50" />
        <rect x="530" y="175" width="60" height="40" />
        <rect x="615" y="185" width="48" height="45" />
      </g>
      {/* River channel + flood overflow */}
      <path
        d={
          isFlooded
            ? 'M 0 40 C 210 60, 390 120, 480 245 C 440 315, 220 350, 0 310 Z'
            : 'M 0 90 C 200 105, 360 155, 520 225 L 520 265 C 340 195, 190 145, 0 130 Z'
        }
        fill="#0891B2"
        fillOpacity={isFlooded ? 0.8 : 0.72}
      />
      {/* Embankment line */}
      <path
        d="M 340 240 Q 440 265 535 320"
        fill="none"
        stroke={isFlooded ? '#EA580C' : '#CBD5E1'}
        strokeWidth="6"
        strokeDasharray={isFlooded ? '10 6' : undefined}
      />
    </svg>
  );
};
