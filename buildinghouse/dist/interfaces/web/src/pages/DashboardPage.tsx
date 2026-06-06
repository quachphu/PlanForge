import { useState } from 'react';
import { useLocation } from 'wouter';
import { auth } from '@mindstudio-ai/interface';
import { motion } from 'motion/react';
import { IconPlus, IconSearch, IconLogout, IconLock } from '@tabler/icons-react';
import { useStore } from '../store';
import { ProjectCard } from '../components/ProjectCard';
import { Button } from '../components/Button';
import { PlanForgeWordmark } from '../components/Brand';
import { Modal } from '../components/Modal';

const FREE_TIER_LIMIT = 3;

export function DashboardPage() {
  const [, navigate] = useLocation();
  const user = useStore((s) => s.user);
  const projects = useStore((s) => s.projects);
  const projectsLoaded = useStore((s) => s.projectsLoaded);
  const [search, setSearch] = useState('');
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  if (!user) return null;

  const atLimit = user.tier === 'free' && projects.length >= FREE_TIER_LIMIT;
  const filtered = search.trim()
    ? projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase()))
    : projects;

  const handleNewProject = () => {
    if (atLimit) {
      setUpgradeOpen(true);
    } else {
      navigate('/projects/new');
    }
  };

  return (
    <div className="dashboard-grid">
      <style>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: 240px 1fr;
          min-height: 100dvh;
        }
        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }
          .dashboard-sidebar {
            position: static !important;
            height: auto !important;
            border-right: none !important;
            border-bottom: 1px solid var(--border-dark) !important;
            flex-direction: row !important;
            align-items: center !important;
            gap: 12px !important;
            padding: 12px 16px !important;
          }
          .dashboard-sidebar .sidebar-search,
          .dashboard-sidebar .sidebar-projects-filter,
          .dashboard-sidebar .sidebar-user-block {
            display: none !important;
          }
          .dashboard-sidebar .sidebar-mark {
            flex-shrink: 0 !important;
          }
          .dashboard-sidebar .sidebar-newproject {
            margin-left: auto !important;
            min-width: 140px !important;
          }
          .dashboard-main {
            padding: 24px 16px 64px !important;
          }
        }
      `}</style>
      {/* Sidebar */}
      <aside
        className="dashboard-sidebar"
        style={{
          background: 'var(--ink)',
          color: 'var(--text-primary-dark)',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          borderRight: '1px solid var(--border-dark)',
          position: 'sticky',
          top: 0,
          height: '100dvh',
        }}
      >
        <div className="sidebar-mark" style={{ padding: '0 8px' }}>
          <PlanForgeWordmark size="md" />
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleNewProject}
          fullWidth
          className="sidebar-newproject"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          {atLimit ? <IconLock size={14} stroke={2} /> : <IconPlus size={14} stroke={2} />}
          New Project
        </Button>

        <div className="sidebar-search" style={{ position: 'relative' }}>
          <IconSearch size={14} stroke={2} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary-dark)' }} />
          <input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mono"
            style={{
              width: '100%',
              background: 'var(--graphite)',
              border: '1px solid var(--border-dark)',
              borderRadius: 6,
              height: 36,
              padding: '0 12px 0 32px',
              fontSize: 12,
              color: 'var(--text-primary-dark)',
              outline: 'none',
            }}
          />
        </div>

        <div className="sidebar-projects-filter">
          <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', padding: '0 8px 8px' }}>Projects</div>
          <div style={{ fontSize: 13, padding: '8px 8px', color: 'var(--text-secondary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>All</span>
            <span className="mono" style={{ color: 'var(--text-tertiary-dark)' }}>{projects.length}</span>
          </div>
        </div>

        {/* User block */}
        <div className="sidebar-user-block" style={{ marginTop: 'auto', borderTop: '1px solid var(--border-dark)', paddingTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 999,
                background: 'var(--signal)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--paper)',
                fontWeight: 600,
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {(user.email?.[0] ?? '?').toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="t-body-small" style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.displayName || 'You'}
              </div>
              <div className="mono" style={{ color: 'var(--text-tertiary-dark)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', marginTop: 4 }}>
            <span className="mono-label" style={{ color: user.tier === 'pro' ? 'var(--plot)' : 'var(--text-tertiary-dark)' }}>
              {(user.tier ?? 'free').toUpperCase()} Plan
            </span>
            <button onClick={() => auth.logout()} className="pressable" aria-label="Sign out" style={{ color: 'var(--text-tertiary-dark)', display: 'flex', cursor: 'pointer' }}>
              <IconLogout size={16} stroke={1.75} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main" style={{ background: 'var(--paper)', padding: '48px 48px 64px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 32 }}>
          <h1 className="t-heading">Projects</h1>
          <div className="mono-label" style={{ color: 'var(--text-tertiary-light)' }}>
            {projects.length} of {user.tier === 'pro' ? '∞' : FREE_TIER_LIMIT}
          </div>
        </div>

        {!projectsLoaded ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '4 / 5', borderRadius: 12 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState onNew={handleNewProject} hasProjects={projects.length > 0} />
        ) : (
          <motion.div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}
          >
            {filtered.map((project) => (
              <motion.div key={project.id} layout transition={{ duration: 0.3 }}>
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
}

function EmptyState({ onNew, hasProjects }: { onNew: () => void; hasProjects: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '96px 24px',
        maxWidth: 520,
        margin: '0 auto',
      }}
    >
      <div
        style={{
          width: 200,
          height: 160,
          background: 'var(--bone)',
          borderRadius: 12,
          marginBottom: 32,
          padding: 16,
          opacity: 0.6,
          position: 'relative',
        }}
      >
        <div style={{ width: '100%', height: '100%', border: '1.5px dashed var(--slate)', borderRadius: 4, position: 'relative' }}>
          <div style={{ position: 'absolute', top: '20%', left: '15%', width: '50%', height: '40%', background: 'var(--concrete)', opacity: 0.7, borderRadius: 2 }} />
          <div style={{ position: 'absolute', bottom: '15%', right: '15%', width: '30%', height: '20%', background: 'rgba(232,179,57,0.5)', borderRadius: 2 }} />
        </div>
      </div>
      <h2 className="t-heading" style={{ marginBottom: 12 }}>
        {hasProjects ? 'No matches.' : 'Your first plan starts here.'}
      </h2>
      <p className="t-body text-secondary" style={{ marginBottom: 32 }}>
        {hasProjects ? 'Try a different search.' : 'Describe a plot of land and what you want to build. Get a labeled site plan, costs, and zoning notes in under a minute.'}
      </p>
      {!hasProjects && (
        <div className="cta-pulse">
          <Button variant="primary" onClick={onNew}>Generate your first plan</Button>
        </div>
      )}
    </div>
  );
}

function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} width={520}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span className="mono-label" style={{ color: 'var(--plot)' }}>Pro Plan</span>
      </div>
      <h2 className="t-heading" style={{ marginBottom: 16 }}>Upgrade to plan more.</h2>
      <p className="t-body text-secondary" style={{ marginBottom: 24 }}>
        You're at {FREE_TIER_LIMIT} projects on the free plan. Pro unlocks unlimited generation and a few extras you'll appreciate.
      </p>

      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        {[
          'Unlimited projects',
          'Priority generation queue',
          'Custom branding on PDF exports',
          'Advanced zoning data with code references',
          'Team workspaces (coming soon)',
        ].map((item, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--plot)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)', fontSize: 10, fontWeight: 700 }}>✓</span>
            {item}
          </li>
        ))}
      </ul>

      <div className="t-body-small text-tertiary" style={{ marginBottom: 24, fontStyle: 'italic' }}>
        Pro tier pricing is in the works. Drop your email and we'll let you know when it's live.
      </div>

      <Button variant="primary" fullWidth onClick={onClose}>Got it, thanks</Button>
    </Modal>
  );
}
