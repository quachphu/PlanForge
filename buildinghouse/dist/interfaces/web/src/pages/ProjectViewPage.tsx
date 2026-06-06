import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'motion/react';
import { IconArrowLeft, IconShare3, IconFileExport, IconRefresh, IconAlertTriangle, IconTrash, IconCheck, IconX, IconDots } from '@tabler/icons-react';
import { useStore } from '../store';
import { api } from '../lib/api';
import { SitePlanCanvas } from '../components/SitePlanCanvas';
import { CostPanel } from '../components/CostPanel';
import { ZoningSidebar } from '../components/ZoningSidebar';
import { Button } from '../components/Button';
import { PlanForgeWordmark } from '../components/Brand';
import { Modal } from '../components/Modal';
import { useIsMobile } from '../lib/useMediaQuery';
import type { ZoneType } from '../lib/types';

const ALL_LAYERS: ZoneType[] = ['building', 'parking', 'green', 'walkway', 'setback'];

type MobileTab = 'plan' | 'cost' | 'zoning';

export function ProjectViewPage({ projectId }: { projectId: string }) {
  const [, navigate] = useLocation();
  const view = useStore((s) => s.projectViews[projectId]);
  const loadProject = useStore((s) => s.loadProject);
  const updateProject = useStore((s) => s.updateProject);
  const deleteProject = useStore((s) => s.deleteProject);
  const setShare = useStore((s) => s.setProjectShareEnabled);
  const pushToast = useStore((s) => s.pushToast);

  const isMobile = useIsMobile();
  const [layersVisible, setLayersVisible] = useState<Record<ZoneType, boolean>>({ building: true, parking: true, green: true, walkway: true, setback: true });
  const [statusMessage, setStatusMessage] = useState<string>('Analyzing lot constraints...');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('plan');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Track whether we've shown the canvas at least once for this project, so
  // the first-reveal staggered animation only plays once per visit.
  const hasRevealedRef = useRef<Record<string, boolean>>({});

  const project = view?.project ?? null;
  const plan = view?.plan ?? null;
  const loading = view?.loading ?? false;
  const justRevealed = !!plan?.sitePlan && !hasRevealedRef.current[projectId];
  // Mark as revealed AFTER render so the first paint plays the animation.
  useEffect(() => {
    if (plan?.sitePlan && !hasRevealedRef.current[projectId]) {
      // Set on next tick so the animation prop is true for the first render.
      const t = setTimeout(() => { hasRevealedRef.current[projectId] = true; }, 100);
      return () => clearTimeout(t);
    }
  }, [plan?.sitePlan, projectId]);

  // Escape key returns to dashboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !shareModalOpen && !exportModalOpen && !deleteConfirmOpen && !editingName && !mobileMenuOpen) {
        navigate('/projects');
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate, shareModalOpen, exportModalOpen, deleteConfirmOpen, editingName, mobileMenuOpen]);

  // Initial load
  useEffect(() => {
    loadProject(projectId);
  }, [projectId, loadProject]);

  // Poll until we have a complete or error plan. Status starts as 'draft'
  // when the project was just created, then transitions to 'generating' and
  // finally 'complete' or 'error'. Poll until we hit a terminal state.
  useEffect(() => {
    if (project?.status === 'complete' || project?.status === 'error') return;
    if (!project) return;
    const messages = ['Analyzing lot constraints...', 'Drafting layout...', 'Calculating costs...', 'Compiling zoning notes...', 'Finalizing...'];
    let i = 0;
    const cycle = setInterval(() => {
      i = (i + 1) % messages.length;
      setStatusMessage(messages[i]);
    }, 2400);
    const poll = setInterval(() => loadProject(projectId), 3000);
    return () => { clearInterval(cycle); clearInterval(poll); };
  }, [project?.status, projectId, loadProject]);

  const handleNameSave = () => {
    if (nameDraft.trim() && project && nameDraft.trim() !== project.name) {
      updateProject(projectId, { name: nameDraft.trim() });
    }
    setEditingName(false);
  };

  const handleRegenerate = async () => {
    if (!project) return;
    pushToast({ type: 'info', title: 'Regenerating plan...' });
    api.generateProjectPlan({ projectId }, { stream: true, onStreamData: () => {} }).catch((err) => {
      pushToast({ type: 'error', title: 'Regeneration failed', caption: err?.message });
    });
    // Reload to pick up the generating state
    setTimeout(() => loadProject(projectId), 500);
  };

  const handleToggleShare = () => {
    if (!project) return;
    setShare(projectId, !project.shareEnabled);
  };

  const handleDelete = async () => {
    await deleteProject(projectId);
    navigate('/projects');
  };

  if (loading && !view?.project) {
    return (
      <div style={{ minHeight: '100dvh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="mono-label" style={{ color: 'var(--text-tertiary-light)' }}>Loading project...</div>
      </div>
    );
  }
  if (!project) {
    return (
      <div style={{ minHeight: '100dvh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div className="t-heading">Project not found.</div>
        <a href="/projects" className="mono-label" style={{ color: 'var(--signal)' }}>← Back to projects</a>
      </div>
    );
  }

  // Mobile layout: tab-based view of plan / cost / zoning
  if (isMobile) {
    return (
      <div style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto', height: '100dvh', overflow: 'hidden', background: 'var(--paper)' }}>
        {/* Mobile top bar */}
        <header style={{ background: 'var(--ink)', color: 'var(--text-primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border-dark)' }}>
          <button onClick={() => navigate('/projects')} className="pressable" style={{ color: 'var(--text-secondary-dark)', display: 'flex', cursor: 'pointer', padding: 6 }}>
            <IconArrowLeft size={18} stroke={2} />
          </button>
          <div style={{ flex: 1, textAlign: 'center', minWidth: 0, padding: '0 12px' }}>
            <div className="t-subheading" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</div>
            <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', fontSize: 9 }}>{project.city}, {project.state}</div>
          </div>
          <button onClick={() => setMobileMenuOpen(true)} className="pressable" style={{ color: 'var(--text-secondary-dark)', display: 'flex', cursor: 'pointer', padding: 6 }}>
            <IconDots size={18} stroke={2} />
          </button>
        </header>

        {/* Validation warning */}
        {plan?.validationWarning && (
          <div style={{ padding: '8px 16px', background: 'color-mix(in oklch, var(--plot) 14%, var(--paper))', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <IconAlertTriangle size={12} stroke={2} style={{ color: 'var(--plot)', flexShrink: 0 }} />
            <span>{plan.validationWarning}</span>
          </div>
        )}

        {/* Tab content */}
        <div style={{ overflow: 'hidden', position: 'relative' }}>
          {mobileTab === 'plan' && (
            <div style={{ width: '100%', height: '100%', position: 'relative', padding: 16, background: 'var(--paper)' }}>
              {project.status === 'generating' && (
                <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 5 }}>
                  <div className="status-pill">
                    <span className="dot dot-pulse" style={{ background: 'var(--plot)' }} />
                    <AnimatePresence mode="wait">
                      <motion.span key={statusMessage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>{statusMessage}</motion.span>
                    </AnimatePresence>
                  </div>
                </div>
              )}
              {project.status === 'error' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, padding: 24, textAlign: 'center' }}>
                  <IconAlertTriangle size={28} stroke={1.5} style={{ color: 'var(--ember)' }} />
                  <div className="t-heading">Generation failed</div>
                  <div className="t-body-small text-secondary">{plan?.errorMessage}</div>
                  <Button variant="primary" onClick={handleRegenerate}>Try again</Button>
                </div>
              )}
              <div className="crossfade" style={{ width: '100%', height: '100%' }}>
                <div data-state={plan?.sitePlan ? 'visible' : 'hidden'}>
                  {plan?.sitePlan && <SitePlanCanvas zones={plan.sitePlan} lotWidthFt={project.lotWidthFt} lotDepthFt={project.lotDepthFt} layersVisible={layersVisible} animate={justRevealed} interactive />}
                </div>
                <div data-state={!plan?.sitePlan && project.status !== 'error' ? 'visible' : 'hidden'}>
                  <SkeletonCanvas lotWidthFt={project.lotWidthFt} lotDepthFt={project.lotDepthFt} />
                </div>
              </div>
            </div>
          )}
          {mobileTab === 'cost' && (
            <div style={{ height: '100%', overflow: 'auto', background: 'var(--graphite)' }}>
              <CostPanel estimate={plan?.costEstimate ?? null} loading={project.status === 'generating'} />
            </div>
          )}
          {mobileTab === 'zoning' && (
            <div style={{ height: '100%', overflow: 'hidden', background: 'var(--bone)', display: 'flex', flexDirection: 'column' }}>
              <ZoningSidebar zoning={plan?.zoningNotes ?? null} loading={project.status === 'generating'} />
            </div>
          )}
        </div>

        {/* Bottom tab bar */}
        <div className="mobile-tabs">
          <button data-active={mobileTab === 'plan'} onClick={() => setMobileTab('plan')} className="pressable">Plan</button>
          <button data-active={mobileTab === 'cost'} onClick={() => setMobileTab('cost')} className="pressable">Cost</button>
          <button data-active={mobileTab === 'zoning'} onClick={() => setMobileTab('zoning')} className="pressable">Zoning</button>
        </div>

        {/* Mobile action menu */}
        <Modal open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)}>
          <h2 className="t-heading" style={{ marginBottom: 24 }}>{project.name}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Button variant="secondary" fullWidth onClick={() => { setMobileMenuOpen(false); setExportModalOpen(true); }}><IconFileExport size={14} stroke={2} /> Export PDF</Button>
            <Button variant="secondary" fullWidth onClick={() => { setMobileMenuOpen(false); setShareModalOpen(true); }}><IconShare3 size={14} stroke={2} /> Share</Button>
            <Button variant="ghost" fullWidth onClick={() => { setMobileMenuOpen(false); handleRegenerate(); }} disabled={project.status === 'generating'}><IconRefresh size={14} stroke={2} /> Regenerate</Button>
            <button onClick={() => { setMobileMenuOpen(false); setDeleteConfirmOpen(true); }} className="pressable" style={{ marginTop: 8, padding: 12, fontSize: 13, color: 'var(--ember)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <IconTrash size={14} stroke={2} /> Delete project
            </button>
          </div>
        </Modal>

        <ShareModal open={shareModalOpen} onClose={() => setShareModalOpen(false)} enabled={project.shareEnabled} slug={project.shareSlug} onToggle={handleToggleShare} />
        <ExportModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} projectId={projectId} />
        <Modal open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
          <h2 className="t-heading" style={{ marginBottom: 12 }}>Delete this project?</h2>
          <p className="t-body text-secondary" style={{ marginBottom: 24 }}>This permanently removes "{project.name}" and its plan history. This can't be undone.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>Keep it</Button>
            <Button variant="primary" style={{ background: 'var(--ember)' }} onClick={handleDelete}>Delete</Button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 320px', gridTemplateRows: '1fr', height: '100dvh', overflow: 'hidden' }}>
      {/* Left sidebar */}
      <aside style={{ background: 'var(--ink)', color: 'var(--text-primary-dark)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-dark)' }}>
          <button onClick={() => navigate('/projects')} className="pressable" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-tertiary-dark)', cursor: 'pointer', marginBottom: 16 }}>
            <IconArrowLeft size={12} stroke={2} /> Projects
          </button>
          {editingName ? (
            <div style={{ display: 'flex', gap: 4 }}>
              <input
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={(e) => e.key === 'Enter' ? handleNameSave() : e.key === 'Escape' ? setEditingName(false) : undefined}
                autoFocus
                className="t-subheading"
                style={{ background: 'var(--graphite)', color: 'var(--text-primary-dark)', border: '1px solid var(--signal)', borderRadius: 4, padding: '4px 8px', flex: 1, outline: 'none' }}
              />
            </div>
          ) : (
            <div
              onClick={() => { setNameDraft(project.name); setEditingName(true); }}
              className="t-subheading pressable"
              style={{ cursor: 'pointer', color: 'var(--text-primary-dark)', wordBreak: 'break-word' }}
              title="Click to rename"
            >
              {project.name}
            </div>
          )}
          <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginTop: 8 }}>
            {project.city}, {project.state} · {project.lotWidthFt}'×{project.lotDepthFt}'
          </div>
        </div>

        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-dark)' }}>
          <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginBottom: 8 }}>Layers</div>
          {ALL_LAYERS.map((layer) => {
            const colors: Record<ZoneType, string> = {
              building: 'var(--concrete)',
              parking: 'var(--plot)',
              green: 'var(--sage)',
              walkway: 'var(--mist)',
              setback: 'var(--slate)',
            };
            return (
              <label key={layer} className="pressable" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px', cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary-dark)', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={layersVisible[layer]}
                  onChange={(e) => setLayersVisible({ ...layersVisible, [layer]: e.target.checked })}
                  style={{ cursor: 'pointer' }}
                />
                <span style={{ width: 12, height: 12, background: colors[layer], borderRadius: 2, flexShrink: 0, opacity: layer === 'setback' ? 0.5 : 1 }} />
                <span style={{ textTransform: 'capitalize' }}>{layer}</span>
              </label>
            );
          })}
        </div>

        <div style={{ padding: '16px', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button variant="secondary" dark size="sm" onClick={() => setExportModalOpen(true)} style={{ width: '100%' }}>
            <IconFileExport size={14} stroke={2} /> Export PDF
          </Button>
          <Button variant="secondary" dark size="sm" onClick={() => setShareModalOpen(true)} style={{ width: '100%' }}>
            <IconShare3 size={14} stroke={2} /> Share
          </Button>
          <Button variant="ghost" dark size="sm" onClick={handleRegenerate} disabled={project.status === 'generating'} style={{ width: '100%' }}>
            <IconRefresh size={14} stroke={2} /> Regenerate
          </Button>
          <button
            onClick={() => setDeleteConfirmOpen(true)}
            className="pressable"
            style={{ marginTop: 8, padding: '8px', fontSize: 12, color: 'var(--ember)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <IconTrash size={12} stroke={2} /> Delete project
          </button>
        </div>
      </aside>

      {/* Center column: canvas + cost panel */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Validation warning strip */}
        {plan?.validationWarning && (
          <div
            style={{
              padding: '10px 24px',
              background: 'color-mix(in oklch, var(--plot) 14%, var(--paper))',
              borderBottom: '1px solid color-mix(in oklch, var(--plot) 40%, transparent)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
            }}
          >
            <IconAlertTriangle size={14} stroke={2} style={{ color: 'var(--plot)', flexShrink: 0 }} />
            <span style={{ color: 'var(--ink)' }}>{plan.validationWarning}</span>
          </div>
        )}

        {/* Canvas area */}
        <div
          style={{
            flex: 1,
            background: 'var(--paper)',
            position: 'relative',
            overflow: 'hidden',
            padding: 32,
          }}
        >
          {project.status === 'generating' && (
            <div style={{ position: 'absolute', top: 32, left: '50%', transform: 'translateX(-50%)', zIndex: 5 }}>
              <div className="status-pill">
                <span className="dot dot-pulse" style={{ background: 'var(--plot)' }} />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={statusMessage}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                  >
                    {statusMessage}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          )}

          {project.status === 'error' && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
              <IconAlertTriangle size={32} stroke={1.5} style={{ color: 'var(--ember)' }} />
              <div className="t-heading">Generation failed</div>
              <div className="t-body text-secondary" style={{ maxWidth: 480, textAlign: 'center' }}>
                {plan?.errorMessage || 'Try regenerating, or simplify the description.'}
              </div>
              <Button variant="primary" onClick={handleRegenerate}>Try again</Button>
            </div>
          )}

          {/* Crossfade between skeleton and rendered canvas without layout shift */}
          <div className="crossfade" style={{ width: '100%', height: '100%' }}>
            <div data-state={plan?.sitePlan ? 'visible' : 'hidden'}>
              {plan?.sitePlan && (
                <SitePlanCanvas
                  zones={plan.sitePlan}
                  lotWidthFt={project.lotWidthFt}
                  lotDepthFt={project.lotDepthFt}
                  layersVisible={layersVisible}
                  animate={justRevealed}
                  interactive
                />
              )}
            </div>
            <div data-state={!plan?.sitePlan && project.status !== 'error' ? 'visible' : 'hidden'}>
              <SkeletonCanvas lotWidthFt={project.lotWidthFt} lotDepthFt={project.lotDepthFt} />
            </div>
          </div>
        </div>

        {/* Cost panel */}
        <CostPanel estimate={plan?.costEstimate ?? null} loading={project.status === 'generating'} />
      </div>

      {/* Right sidebar: zoning */}
      <aside style={{ background: 'var(--bone)', borderLeft: '1px solid var(--border-light)', overflow: 'hidden', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <ZoningSidebar zoning={plan?.zoningNotes ?? null} loading={project.status === 'generating'} />
      </aside>

      {/* Modals */}
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        enabled={project.shareEnabled}
        slug={project.shareSlug}
        onToggle={handleToggleShare}
      />
      <ExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        projectId={projectId}
      />
      <Modal open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <h2 className="t-heading" style={{ marginBottom: 12 }}>Delete this project?</h2>
        <p className="t-body text-secondary" style={{ marginBottom: 24 }}>
          This permanently removes "{project.name}" and its plan history. This can't be undone.
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>Keep it</Button>
          <Button
            variant="primary"
            style={{ background: 'var(--ember)' }}
            onClick={handleDelete}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
  void PlanForgeWordmark; // future-proofing reference
}

function SkeletonCanvas({ lotWidthFt, lotDepthFt }: { lotWidthFt: number; lotDepthFt: number }) {
  // SVG-based skeleton that scales to fit the canvas area without overflow.
  const padding = Math.max(lotWidthFt, lotDepthFt) * 0.1;
  const vbW = lotWidthFt + padding * 2;
  const vbH = lotDepthFt + padding * 2;
  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <rect
        x={padding}
        y={padding}
        width={lotWidthFt}
        height={lotDepthFt}
        fill="color-mix(in oklch, var(--mist) 30%, var(--paper))"
        stroke="var(--slate)"
        strokeWidth={Math.max(lotWidthFt, lotDepthFt) * 0.005}
        strokeDasharray={`${lotWidthFt * 0.012} ${lotWidthFt * 0.008}`}
        vectorEffect="non-scaling-stroke"
      >
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1.8s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}

function ShareModal({ open, onClose, enabled, slug, onToggle }: { open: boolean; onClose: () => void; enabled: boolean; slug: string; onToggle: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/share/${slug}`;
  const handleCopy = () => {
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="t-heading" style={{ marginBottom: 8 }}>Share this plan</h2>
      <p className="t-body text-secondary" style={{ marginBottom: 24 }}>
        {enabled ? 'Anyone with the link can view a read-only version of this plan.' : 'Sharing is off. Turn it on to generate a public link.'}
      </p>

      <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, background: 'var(--bone)', borderRadius: 10, cursor: 'pointer' }}>
        <input type="checkbox" checked={enabled} onChange={onToggle} style={{ width: 18, height: 18, cursor: 'pointer' }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 500, fontSize: 14 }}>Public link enabled</div>
          <div className="t-body-small text-tertiary">Anyone with the link can view, no account required.</div>
        </div>
      </label>

      {enabled && (
        <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'center', background: 'var(--paper)', border: '1px solid var(--border-light)', borderRadius: 8, padding: '8px 12px' }}>
          <span className="mono" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary-light)' }}>{url}</span>
          <Button variant="primary" size="sm" onClick={handleCopy}>
            {copied ? <><IconCheck size={14} stroke={2} /> Copied</> : 'Copy'}
          </Button>
        </div>
      )}
    </Modal>
  );
}

function ExportModal({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId: string }) {
  const [state, setState] = useState<'idle' | 'generating' | 'ready' | 'error'>('idle');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && state === 'idle') {
      setState('generating');
      api.exportProjectPdf({ projectId }).then((res) => {
        setUrl(res.url);
        setState('ready');
      }).catch((err) => {
        setError(err?.message || 'PDF export failed.');
        setState('error');
      });
    }
    if (!open) {
      setState('idle');
      setUrl('');
      setError('');
    }
  }, [open, projectId, state]);

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="t-heading" style={{ marginBottom: 8 }}>Export PDF</h2>

      {state === 'generating' && (
        <>
          <p className="t-body text-secondary" style={{ marginBottom: 24 }}>Preparing your report...</p>
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24, gap: 4 }}>
            <PaperStack />
          </div>
          <div className="mono-label" style={{ textAlign: 'center', color: 'var(--text-tertiary-light)' }}>This usually takes 10-20 seconds.</div>
        </>
      )}

      {state === 'ready' && (
        <>
          <p className="t-body text-secondary" style={{ marginBottom: 24 }}>Your report is ready.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="primary" onClick={() => window.open(url, '_blank')} fullWidth>
              <IconFileExport size={14} stroke={2} /> Download PDF
            </Button>
          </div>
        </>
      )}

      {state === 'error' && (
        <>
          <p className="t-body" style={{ marginBottom: 16, color: 'var(--ember)' }}>
            <IconX size={14} stroke={2} style={{ display: 'inline-block', marginRight: 4 }} />
            {error}
          </p>
          <Button variant="secondary" onClick={onClose} fullWidth>Close</Button>
        </>
      )}
    </Modal>
  );
}

function PaperStack() {
  return (
    <>
      <style>{`
        @keyframes paperFly1 { 0%, 100% { transform: translate(-12px, -8px) rotate(-4deg); } 50% { transform: translate(0,0) rotate(0deg); } }
        @keyframes paperFly2 { 0%, 100% { transform: translate(0, 0) rotate(2deg); } 50% { transform: translate(0,0) rotate(0deg); } }
        @keyframes paperFly3 { 0%, 100% { transform: translate(12px, 8px) rotate(3deg); } 50% { transform: translate(0,0) rotate(0deg); } }
      `}</style>
      <div style={{ position: 'relative', width: 80, height: 100 }}>
        {[1, 2, 3].map((n, i) => (
          <div
            key={n}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'var(--bone)',
              border: '1px solid color-mix(in oklch, var(--ink) 12%, transparent)',
              borderRadius: 4,
              boxShadow: '0 2px 8px rgba(14,23,38,0.08)',
              animation: `paperFly${n} 2s var(--ease-in-out) ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
    </>
  );
}
