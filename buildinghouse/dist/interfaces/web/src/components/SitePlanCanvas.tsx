import { useMemo } from 'react';
import type { Zone, ZoneType } from '../lib/types';
import { useStore } from '../store';

interface SitePlanCanvasProps {
  zones: Zone[];
  lotWidthFt: number;
  lotDepthFt: number;
  showDimensions?: boolean;
  showLabels?: boolean;
  layersVisible?: Record<ZoneType, boolean>;
  interactive?: boolean;
  animate?: boolean;
  watermark?: boolean;
}

const ZONE_COLORS: Record<ZoneType, { fill: string; stroke: string; fillOpacity: number; strokeOpacity: number }> = {
  building: { fill: 'var(--concrete)', stroke: 'var(--ink)', fillOpacity: 1, strokeOpacity: 0.8 },
  parking: { fill: 'var(--plot)', stroke: 'var(--ink)', fillOpacity: 0.7, strokeOpacity: 0 },
  green: { fill: 'var(--sage)', stroke: 'var(--ink)', fillOpacity: 0.7, strokeOpacity: 0 },
  walkway: { fill: 'var(--mist)', stroke: 'var(--slate)', fillOpacity: 1, strokeOpacity: 0.4 },
  setback: { fill: 'transparent', stroke: 'var(--slate)', fillOpacity: 0, strokeOpacity: 1 },
};

/**
 * The site plan SVG renderer. Renders zones, dimensions, labels, north arrow,
 * scale bar over a Paper background. Coordinates use lot-feet with (0,0) at
 * bottom-left; SVG Y is flipped during render.
 */
export function SitePlanCanvas({
  zones,
  lotWidthFt,
  lotDepthFt,
  showDimensions = true,
  showLabels = true,
  layersVisible,
  interactive = true,
  animate = false,
  watermark = false,
}: SitePlanCanvasProps) {
  const illuminatedZone = useStore((s) => s.illuminatedZone);
  const setIlluminatedZone = useStore((s) => s.setIlluminatedZone);

  const padding = useMemo(() => Math.max(lotWidthFt, lotDepthFt) * 0.12, [lotWidthFt, lotDepthFt]);
  const vbW = lotWidthFt + padding * 2;
  const vbH = lotDepthFt + padding * 2;

  // Lot-feet → SVG coordinates (Y flipped)
  const tx = (x: number) => x + padding;
  const ty = (y: number) => lotDepthFt - y + padding;

  const polygonD = (poly: { x: number; y: number }[]) =>
    poly.map((p, i) => `${i === 0 ? 'M' : 'L'} ${tx(p.x).toFixed(2)} ${ty(p.y).toFixed(2)}`).join(' ') + ' Z';

  // Sort zones for proper layering: setback bottom, building top
  const renderOrder: ZoneType[] = ['setback', 'green', 'walkway', 'parking', 'building'];
  const sortedZones = useMemo(
    () => [...zones].sort((a, b) => renderOrder.indexOf(a.type) - renderOrder.indexOf(b.type)),
    [zones],
  );

  // Compute centroid for label placement
  const centroid = (poly: { x: number; y: number }[]) => {
    let cx = 0, cy = 0;
    for (const p of poly) { cx += p.x; cy += p.y; }
    return { cx: tx(cx / poly.length), cy: ty(cy / poly.length) };
  };

  const dimSize = Math.max(lotWidthFt, lotDepthFt) * 0.018;
  const labelSize = Math.max(lotWidthFt, lotDepthFt) * 0.018;
  const strokeBase = Math.max(lotWidthFt, lotDepthFt) * 0.0035;

  return (
    <svg
      className="canvas"
      viewBox={`0 0 ${vbW} ${vbH}`}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      {/* Subtle paper-grain background fill (extends slightly beyond lot for elegance) */}
      <rect x="0" y="0" width={vbW} height={vbH} fill="var(--paper)" />

      {/* Lot boundary */}
      <rect
        x={tx(0)}
        y={ty(lotDepthFt)}
        width={lotWidthFt}
        height={lotDepthFt}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth={strokeBase}
        vectorEffect="non-scaling-stroke"
        style={animate ? { strokeDasharray: 4000, strokeDashoffset: 4000, animation: 'drawBoundary 700ms var(--ease-mechanical) forwards' } : undefined}
      />

      {/* Zones */}
      {sortedZones.map((zone, i) => {
        const visible = !layersVisible || layersVisible[zone.type];
        if (!visible) return null;
        const colors = ZONE_COLORS[zone.type];
        const isIlluminated = interactive && illuminatedZone === zone.type;
        const dasharray = zone.type === 'setback' ? `${dimSize * 1.2} ${dimSize * 0.8}` : 'none';
        const animationDelay = animate ? `${300 + i * 100}ms` : undefined;
        return (
          <g
            key={i}
            onMouseEnter={interactive ? () => setIlluminatedZone(zone.type) : undefined}
            onMouseLeave={interactive ? () => setIlluminatedZone(null) : undefined}
            style={{
              cursor: interactive ? 'pointer' : 'default',
              opacity: animate ? 0 : 1,
              animation: animate ? `zoneAppear var(--d-mid) var(--ease-out-snappy) ${animationDelay} forwards` : undefined,
              transformOrigin: 'center',
              transformBox: 'fill-box',
            }}
          >
            <path
              d={polygonD(zone.polygon)}
              fill={colors.fill}
              fillOpacity={isIlluminated ? Math.min(colors.fillOpacity + 0.1, 1) : colors.fillOpacity}
              stroke={isIlluminated ? 'var(--signal)' : colors.stroke}
              strokeWidth={isIlluminated ? strokeBase * 1.6 : strokeBase}
              strokeOpacity={isIlluminated ? 1 : colors.strokeOpacity}
              strokeDasharray={dasharray}
              vectorEffect="non-scaling-stroke"
              style={{
                filter: isIlluminated ? `drop-shadow(0 0 ${dimSize * 0.5}px color-mix(in oklch, var(--signal) 40%, transparent))` : undefined,
                transition: 'fill-opacity var(--d-base) var(--ease-out), stroke var(--d-base) var(--ease-out), stroke-width var(--d-base) var(--ease-out), filter var(--d-base) var(--ease-out)',
              }}
            />
            {/* Parking stripes */}
            {zone.type === 'parking' && layersVisible?.parking !== false && renderParkingStripes(zone, tx, ty, dimSize)}
            {/* Trees on green zones */}
            {zone.type === 'green' && layersVisible?.green !== false && renderTrees(zone, tx, ty, dimSize)}
          </g>
        );
      })}

      {/* Zone labels */}
      {showLabels && sortedZones.filter((z) => z.type !== 'setback').map((zone, i) => {
        const visible = !layersVisible || layersVisible[zone.type];
        if (!visible) return null;
        const { cx, cy } = centroid(zone.polygon);
        return (
          <text
            key={`label-${i}`}
            x={cx}
            y={cy}
            fontFamily="var(--font-mono)"
            fontSize={labelSize}
            fill="var(--ink)"
            fillOpacity={0.78}
            textAnchor="middle"
            dominantBaseline="middle"
            letterSpacing={labelSize * 0.08}
            style={{
              textTransform: 'uppercase',
              fontWeight: 500,
              pointerEvents: 'none',
              opacity: animate ? 0 : 1,
              animation: animate ? `labelAppear var(--d-base) var(--ease-out) ${1200 + i * 80}ms forwards` : undefined,
            }}
          >
            {zone.type.toUpperCase()}
          </text>
        );
      })}

      {/* Dimension lines along lot edges */}
      {showDimensions && (
        <g>
          {/* Bottom dimension */}
          <line
            x1={tx(0)}
            y1={ty(0) + padding * 0.45}
            x2={tx(lotWidthFt)}
            y2={ty(0) + padding * 0.45}
            stroke="var(--ink)"
            strokeOpacity={0.5}
            strokeWidth={strokeBase * 0.5}
            vectorEffect="non-scaling-stroke"
          />
          <text
            x={tx(lotWidthFt / 2)}
            y={ty(0) + padding * 0.7}
            fontFamily="var(--font-mono)"
            fontSize={dimSize}
            fill="var(--ink)"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {lotWidthFt}' 0"
          </text>
          {/* Right dimension */}
          <line
            x1={tx(lotWidthFt) + padding * 0.45}
            y1={ty(lotDepthFt)}
            x2={tx(lotWidthFt) + padding * 0.45}
            y2={ty(0)}
            stroke="var(--ink)"
            strokeOpacity={0.5}
            strokeWidth={strokeBase * 0.5}
            vectorEffect="non-scaling-stroke"
          />
          <text
            x={tx(lotWidthFt) + padding * 0.7}
            y={ty(lotDepthFt / 2)}
            fontFamily="var(--font-mono)"
            fontSize={dimSize}
            fill="var(--ink)"
            textAnchor="middle"
            dominantBaseline="middle"
            transform={`rotate(-90 ${tx(lotWidthFt) + padding * 0.7} ${ty(lotDepthFt / 2)})`}
          >
            {lotDepthFt}' 0"
          </text>
        </g>
      )}

      {/* North arrow */}
      <g transform={`translate(${tx(lotWidthFt) - padding * 0.3} ${ty(lotDepthFt) + padding * 0.2})`}>
        <circle r={dimSize * 1.5} fill="none" stroke="var(--ink)" strokeOpacity={0.4} strokeWidth={strokeBase * 0.4} vectorEffect="non-scaling-stroke" />
        <path d={`M 0 ${-dimSize * 1.2} L ${dimSize * 0.55} ${dimSize * 0.6} L 0 ${dimSize * 0.2} L ${-dimSize * 0.55} ${dimSize * 0.6} Z`} fill="var(--ink)" />
        <text x="0" y={dimSize * 1.2} fontFamily="var(--font-mono)" fontSize={dimSize * 0.7} fill="var(--ink)" textAnchor="middle" dominantBaseline="middle">N</text>
      </g>

      {/* Scale bar */}
      <g transform={`translate(${tx(0)} ${ty(0) + padding * 0.95})`}>
        {[0, 1, 2, 3].map((seg) => {
          const segWidth = lotWidthFt * 0.06;
          return (
            <rect
              key={seg}
              x={seg * segWidth}
              y={0}
              width={segWidth}
              height={dimSize * 0.25}
              fill={seg % 2 === 0 ? 'var(--ink)' : 'none'}
              stroke="var(--ink)"
              strokeWidth={strokeBase * 0.3}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <text x="0" y={dimSize * 1.0} fontFamily="var(--font-mono)" fontSize={dimSize * 0.6} fill="var(--ink)" fillOpacity={0.55}>0</text>
        <text x={lotWidthFt * 0.24} y={dimSize * 1.0} fontFamily="var(--font-mono)" fontSize={dimSize * 0.6} fill="var(--ink)" fillOpacity={0.55} textAnchor="end">{Math.round(lotWidthFt * 0.24)}'</text>
      </g>

      {/* Watermark for share view */}
      {watermark && (
        <text
          x={vbW / 2}
          y={vbH / 2}
          fontFamily="var(--font-mono)"
          fontSize={Math.max(vbW, vbH) * 0.08}
          fill="var(--ink)"
          fillOpacity={0.04}
          textAnchor="middle"
          dominantBaseline="middle"
          letterSpacing={4}
          style={{ textTransform: 'uppercase', fontWeight: 500, pointerEvents: 'none' }}
          transform={`rotate(-30 ${vbW / 2} ${vbH / 2})`}
        >
          SHARED
        </text>
      )}

      <style>{`
        @keyframes drawBoundary { to { stroke-dashoffset: 0; } }
        @keyframes zoneAppear { from { opacity: 0; transform: scale(0.94) translateY(2px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes labelAppear { from { opacity: 0; transform: translateY(2px); } to { opacity: 0.78; transform: translateY(0); } }
      `}</style>
    </svg>
  );
}

function renderParkingStripes(zone: Zone, tx: (x: number) => number, ty: (y: number) => number, _dimSize: number) {
  // Compute polygon bounding box
  const xs = zone.polygon.map((p) => p.x);
  const ys = zone.polygon.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;
  const stripeSpacing = 9; // ~9 ft spacing matches a parking space width
  const stripes: { x1: number; y1: number; x2: number; y2: number }[] = [];
  // Decide stripe orientation by aspect ratio — stripes perpendicular to the long axis
  const horizontalStripes = width >= height;
  if (horizontalStripes) {
    for (let x = minX + stripeSpacing; x < maxX; x += stripeSpacing) {
      stripes.push({ x1: x, y1: minY, x2: x, y2: maxY });
    }
  } else {
    for (let y = minY + stripeSpacing; y < maxY; y += stripeSpacing) {
      stripes.push({ x1: minX, y1: y, x2: maxX, y2: y });
    }
  }
  return stripes.map((s, i) => (
    <line
      key={`stripe-${i}`}
      x1={tx(s.x1)} y1={ty(s.y1)} x2={tx(s.x2)} y2={ty(s.y2)}
      stroke="rgba(255,255,255,0.7)"
      strokeWidth="0.5"
      vectorEffect="non-scaling-stroke"
    />
  ));
}

function renderTrees(zone: Zone, tx: (x: number) => number, ty: (y: number) => number, dimSize: number) {
  const xs = zone.polygon.map((p) => p.x);
  const ys = zone.polygon.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX, h = maxY - minY;
  // Density: 1 tree per ~400 sqft, capped 3-7
  const treeCount = Math.min(7, Math.max(3, Math.round((w * h) / 400)));
  // Deterministic pseudo-random placement
  const seed = (Math.round(minX) * 31 + Math.round(minY) * 17 + Math.round(w) * 7);
  const rand = (i: number) => {
    const x = Math.sin(seed + i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const trees = [];
  for (let i = 0; i < treeCount; i++) {
    const margin = 3;
    const cx = minX + margin + rand(i * 2) * Math.max(0, (w - margin * 2));
    const cy = minY + margin + rand(i * 2 + 1) * Math.max(0, (h - margin * 2));
    const r = 2 + rand(i * 2 + 3) * 1.5;
    trees.push({ cx, cy, r });
  }
  return trees.map((t, i) => (
    <circle
      key={`tree-${i}`}
      cx={tx(t.cx)} cy={ty(t.cy)} r={t.r}
      fill="color-mix(in oklch, var(--sage) 70%, var(--ink))"
      stroke="var(--ink)"
      strokeOpacity={0.4}
      strokeWidth="0.4"
      vectorEffect="non-scaling-stroke"
    />
  ));
}
