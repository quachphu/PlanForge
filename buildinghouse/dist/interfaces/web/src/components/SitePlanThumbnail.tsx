import type { Zone, ZoneType } from '../lib/types';

const ZONE_COLORS: Record<ZoneType, string> = {
  building: '#C8CCD1',
  parking: 'rgba(232, 179, 57, 0.72)',
  green: 'rgba(169, 193, 154, 0.72)',
  walkway: '#DEE3E8',
  setback: 'transparent',
};

/**
 * Compact site plan thumbnail for project cards. No labels, no dimensions —
 * just clean shape silhouettes.
 */
export function SitePlanThumbnail({
  zones,
  lotWidthFt,
  lotDepthFt,
  size = 'card',
}: {
  zones: Zone[];
  lotWidthFt: number;
  lotDepthFt: number;
  size?: 'card' | 'mini';
}) {
  const padding = Math.max(lotWidthFt, lotDepthFt) * 0.04;
  const vbW = lotWidthFt + padding * 2;
  const vbH = lotDepthFt + padding * 2;
  const tx = (x: number) => x + padding;
  const ty = (y: number) => lotDepthFt - y + padding;

  const renderOrder: ZoneType[] = ['setback', 'green', 'walkway', 'parking', 'building'];
  const sorted = [...zones].sort((a, b) => renderOrder.indexOf(a.type) - renderOrder.indexOf(b.type));
  const stroke = Math.max(lotWidthFt, lotDepthFt) * 0.005;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      {/* Lot boundary */}
      <rect
        x={tx(0)} y={ty(lotDepthFt)}
        width={lotWidthFt} height={lotDepthFt}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth={stroke}
        strokeOpacity={0.6}
        vectorEffect="non-scaling-stroke"
      />
      {sorted.map((zone, i) => {
        if (zone.type === 'setback') {
          return (
            <path
              key={i}
              d={polygonPath(zone.polygon, tx, ty)}
              fill="none"
              stroke="var(--slate)"
              strokeWidth={stroke * 0.6}
              strokeOpacity={0.4}
              strokeDasharray={`${lotWidthFt * 0.012} ${lotWidthFt * 0.008}`}
              vectorEffect="non-scaling-stroke"
            />
          );
        }
        return (
          <path
            key={i}
            d={polygonPath(zone.polygon, tx, ty)}
            fill={ZONE_COLORS[zone.type]}
            stroke="var(--ink)"
            strokeWidth={stroke * 0.5}
            strokeOpacity={zone.type === 'building' ? 0.6 : 0}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
  void size;
}

function polygonPath(poly: { x: number; y: number }[], tx: (x: number) => number, ty: (y: number) => number): string {
  return poly.map((p, i) => `${i === 0 ? 'M' : 'L'} ${tx(p.x).toFixed(2)} ${ty(p.y).toFixed(2)}`).join(' ') + ' Z';
}
