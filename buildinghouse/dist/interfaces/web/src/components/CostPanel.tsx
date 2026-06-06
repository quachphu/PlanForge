import { useState } from 'react';
import { motion } from 'motion/react';
import { IconChevronDown } from '@tabler/icons-react';
import type { CostEstimate } from '../lib/types';
import { useStore } from '../store';
import { formatMoney, formatMoneyRange } from '../lib/format';

interface CostPanelProps {
  estimate: CostEstimate | null;
  loading?: boolean;
  defaultCollapsed?: boolean;
}

const CATEGORY_TO_ZONE: Record<string, 'building' | 'parking' | 'green' | 'walkway' | null> = {
  'Foundation': 'building',
  'Structure': 'building',
  'MEP': 'building',
  'Finishes': 'building',
  'Site Work': 'walkway',
  'Contingency': null,
};

export function CostPanel({ estimate, loading, defaultCollapsed = false }: CostPanelProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const setIlluminatedZone = useStore((s) => s.setIlluminatedZone);

  return (
    <motion.div
      animate={{ height: collapsed ? 56 : 280 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      style={{
        background: 'var(--graphite)',
        color: 'var(--text-primary-dark)',
        borderTop: '1px solid var(--border-dark)',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      {/* Top header row — visible whether collapsed or open */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          height: 56,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flex: 1, minWidth: 0 }}>
          <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)' }}>Total Estimate</div>
          {estimate ? (
            <>
              <div
                className="mono"
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  color: 'var(--plot)',
                  letterSpacing: '-0.01em',
                }}
              >
                {formatMoneyRange(estimate.grandTotalLow, estimate.grandTotalHigh, true)}
              </div>
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)' }}>
                {estimate.regionalMultiplier > 1 ? `+${Math.round((estimate.regionalMultiplier - 1) * 100)}%` :
                 estimate.regionalMultiplier < 1 ? `${Math.round((estimate.regionalMultiplier - 1) * 100)}%` :
                 'baseline'} vs. national
              </div>
            </>
          ) : loading ? (
            <div className="skeleton" style={{ width: 200, height: 22 }} />
          ) : null}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand cost panel' : 'Collapse cost panel'}
          className="pressable"
          style={{
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-tertiary-dark)',
            cursor: 'pointer',
            borderRadius: 6,
          }}
        >
          <motion.div animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.2 }}>
            <IconChevronDown size={18} stroke={2} />
          </motion.div>
        </button>
      </div>

      {/* Expanded content */}
      {!collapsed && (
        <div style={{ padding: '4px 24px 20px', overflow: 'auto', height: 280 - 56 }}>
          {estimate ? (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 2fr 1fr 1fr',
                  gap: '8px 24px',
                  alignItems: 'baseline',
                  borderBottom: '1px solid var(--border-dark)',
                  paddingBottom: 8,
                  marginBottom: 8,
                }}
              >
                <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)' }}>Category</div>
                <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)' }}>Notes</div>
                <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', textAlign: 'right' }}>Low</div>
                <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', textAlign: 'right' }}>High</div>
              </div>
              {estimate.categories.map((cat, i) => {
                const zone = CATEGORY_TO_ZONE[cat.category];
                return (
                  <div
                    key={i}
                    onMouseEnter={() => zone && setIlluminatedZone(zone)}
                    onMouseLeave={() => setIlluminatedZone(null)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 2fr 1fr 1fr',
                      gap: '8px 24px',
                      alignItems: 'baseline',
                      padding: '8px 0',
                      cursor: zone ? 'default' : 'default',
                      borderRadius: 4,
                      transition: 'background var(--d-fast) var(--ease-out)',
                    }}
                    onMouseOver={(e) => zone && (e.currentTarget.style.background = 'color-mix(in oklch, var(--paper) 4%, transparent)')}
                    onMouseOut={(e) => zone && (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{cat.category}</div>
                    <div className="t-body-small" style={{ color: 'var(--text-tertiary-dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.notes}</div>
                    <div className="mono" style={{ textAlign: 'right' }}>{formatMoney(cat.lowEstimate)}</div>
                    <div className="mono" style={{ textAlign: 'right' }}>{formatMoney(cat.highEstimate)}</div>
                  </div>
                );
              })}
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginTop: 12, lineHeight: 1.5 }}>
                {estimate.basedOn} · For planning purposes only.
              </div>
            </>
          ) : loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr', gap: 24, alignItems: 'center' }}>
                  <div className="skeleton" style={{ height: 14, width: '60%' }} />
                  <div className="skeleton" style={{ height: 12, width: '85%' }} />
                  <div className="skeleton" style={{ height: 12, width: 60, justifySelf: 'end' }} />
                  <div className="skeleton" style={{ height: 12, width: 70, justifySelf: 'end' }} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </motion.div>
  );
}
