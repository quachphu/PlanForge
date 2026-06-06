import { useStore } from '../store';
import { AnimatePresence, motion } from 'motion/react';
import { IconCheck, IconAlertTriangle, IconInfoCircle, IconX } from '@tabler/icons-react';

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 1000,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.type === 'success' ? IconCheck : t.type === 'error' ? IconAlertTriangle : IconInfoCircle;
          const accent = t.type === 'success' ? 'var(--plot)' : t.type === 'error' ? 'var(--ember)' : 'var(--signal)';
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
              style={{
                width: 360,
                background: 'var(--graphite)',
                color: 'var(--text-primary-dark)',
                borderRadius: 10,
                padding: '12px 16px',
                paddingLeft: 19,
                position: 'relative',
                boxShadow: '0 8px 32px rgba(14,23,38,0.24), inset 0 1px 0 rgba(247,244,237,0.06)',
                pointerEvents: 'auto',
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: accent, borderRadius: '10px 0 0 10px' }} />
              <Icon size={18} stroke={2} style={{ color: accent, flexShrink: 0, marginTop: 1 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="t-body-small" style={{ fontWeight: 500, color: 'var(--text-primary-dark)' }}>{t.title}</div>
                {t.caption && <div className="t-body-small" style={{ color: 'var(--text-tertiary-dark)', marginTop: 2 }}>{t.caption}</div>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                style={{ color: 'var(--text-tertiary-dark)', padding: 2, marginTop: -2, marginRight: -4, cursor: 'pointer' }}
                className="pressable"
              >
                <IconX size={16} stroke={1.75} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
