import { IconAlertTriangle } from '@tabler/icons-react';
import type { ZoningNotes } from '../lib/types';

export function ZoningSidebar({ zoning, loading }: { zoning: ZoningNotes | null; loading?: boolean }) {
  if (loading || !zoning) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="skeleton" style={{ height: 40, width: 100 }} />
        <div className="skeleton" style={{ height: 12, width: '70%' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 16 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i}>
              <div className="skeleton" style={{ height: 12, width: 120, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 16, width: '90%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 20px', overflowY: 'auto', overflowX: 'hidden', maxHeight: '100%', height: '100%', boxSizing: 'border-box' }}>
      <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginBottom: 4 }}>Zoning & Setbacks</div>
      <div
        className="mono"
        style={{
          fontSize: 36,
          fontWeight: 600,
          color: 'var(--plot)',
          letterSpacing: '0.04em',
          marginTop: 8,
          marginBottom: 4,
        }}
      >
        {zoning.zoneCode}
      </div>
      <div className="t-body-small text-secondary" style={{ marginBottom: 24 }}>
        {zoning.zoneDescription}
      </div>

      {zoning.complianceWarnings.length > 0 && (
        <div
          style={{
            background: 'color-mix(in oklch, var(--ember) 8%, transparent)',
            border: '1px solid color-mix(in oklch, var(--ember) 30%, transparent)',
            borderRadius: 8,
            padding: 12,
            marginBottom: 24,
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
          }}
        >
          <IconAlertTriangle size={16} stroke={2} style={{ color: 'var(--ember)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <div className="mono-label" style={{ color: 'var(--ember)', marginBottom: 4 }}>Compliance Warnings</div>
            {zoning.complianceWarnings.map((w, i) => (
              <div key={i} className="t-body-small" style={{ color: 'var(--ember)' }}>{w}</div>
            ))}
          </div>
        </div>
      )}

      <Section label="Setbacks">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <SetbackPill label="Front" value={`${zoning.setbacks.front}'`} />
          <SetbackPill label="Rear" value={`${zoning.setbacks.rear}'`} />
          <SetbackPill label="Left" value={`${zoning.setbacks.left}'`} />
          <SetbackPill label="Right" value={`${zoning.setbacks.right}'`} />
        </div>
      </Section>

      <Section label="Building Envelope">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <SetbackPill label="Max Height" value={`${zoning.maxHeightFt}'`} />
          <SetbackPill label="Max Coverage" value={`${zoning.maxLotCoveragePct}%`} />
        </div>
      </Section>

      <Section label="Parking">
        <div className="t-body-small" style={{ color: 'var(--text-secondary-light)', lineHeight: 1.55 }}>
          {zoning.parkingMinimum}
        </div>
      </Section>

      <Section label="Permitting Notes">
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {zoning.permittingNotes.map((n, i) => (
            <li key={i} className="t-body-small" style={{ color: 'var(--text-secondary-light)', lineHeight: 1.55, paddingLeft: 12, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 0, top: 6, width: 4, height: 4, borderRadius: '50%', background: 'var(--text-tertiary-light)' }} />
              {n}
            </li>
          ))}
        </ul>
      </Section>

      <div className="t-body-small text-tertiary" style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-light)', fontStyle: 'italic', lineHeight: 1.5 }}>
        For planning purposes only. Verify with your local jurisdiction and a licensed professional before committing to any project.
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div
        className="mono-label"
        style={{
          color: 'var(--text-tertiary-light)',
          marginBottom: 10,
          paddingBottom: 6,
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

function SetbackPill({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: 'var(--bone)',
        borderRadius: 6,
        padding: '10px 12px',
      }}
    >
      <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginBottom: 4 }}>{label}</div>
      <div className="mono" style={{ fontSize: 18, fontWeight: 500, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}
