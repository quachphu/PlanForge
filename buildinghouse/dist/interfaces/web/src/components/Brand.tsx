// PlanForge brand mark + wordmark.

export function PlanForgeMark({ size = 28, color }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, color }}
      aria-hidden="true"
    >
      {/* Outer plot boundary */}
      <rect x="2" y="6" width="28" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      {/* Building footprint */}
      <rect x="6" y="10" width="11" height="12" rx="0.5" fill="currentColor" />
      {/* Plot accent square */}
      <rect x="20" y="17" width="6" height="5" rx="0.5" fill="#E8B339" />
    </svg>
  );
}

export function PlanForgeWordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: { mark: 22, font: 16, gap: 8 }, md: { mark: 28, font: 20, gap: 10 }, lg: { mark: 36, font: 26, gap: 12 } };
  const s = sizes[size];
  return (
    <div className="no-select" style={{ display: 'inline-flex', alignItems: 'center', gap: s.gap }}>
      <PlanForgeMark size={s.mark} />
      <span
        style={{
          fontFamily: "'Bricolage Grotesque', system-ui, sans-serif",
          fontWeight: 600,
          letterSpacing: '-0.02em',
          fontSize: s.font,
          color: 'currentColor',
          lineHeight: 1,
        }}
      >
        PlanForge
      </span>
    </div>
  );
}
