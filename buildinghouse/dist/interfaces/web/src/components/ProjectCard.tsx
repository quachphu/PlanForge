import { useLocation } from 'wouter';
import { motion } from 'motion/react';
import { IconArrowUpRight, IconShare3, IconCopy, IconTrash, IconDots } from '@tabler/icons-react';
import { useState } from 'react';
import type { ProjectSummary } from '../lib/types';
import { SitePlanThumbnail } from './SitePlanThumbnail';
import { useStore } from '../store';
import { formatMoneyRange, formatSqft, formatProjectType } from '../lib/format';

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const [, navigate] = useLocation();
  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const deleteProject = useStore((s) => s.deleteProject);
  const duplicateProject = useStore((s) => s.duplicateProject);

  const dotColor = project.status === 'generating' ? 'var(--plot)' :
                   project.status === 'complete' ? 'var(--sage)' :
                   project.status === 'error' ? 'var(--ember)' : 'var(--slate)';
  const lotSqft = project.lotWidthFt * project.lotDepthFt;

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false); }}
      onClick={() => navigate(`/projects/${project.id}`)}
      style={{
        background: 'var(--bone)',
        border: '1px solid var(--border-light)',
        borderRadius: 12,
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
        userSelect: 'none',
      }}
      animate={{ y: hovered ? -2 : 0 }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      className="pressable"
    >
      {/* Thumbnail */}
      <div
        style={{
          aspectRatio: '4 / 3',
          background: 'var(--paper)',
          borderBottom: '1px solid var(--border-light)',
          padding: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Status dot */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: dotColor,
            zIndex: 2,
          }}
        />

        {/* "Open" pill on hover */}
        <motion.div
          initial={false}
          animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : 4 }}
          transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1], delay: hovered ? 0.06 : 0 }}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: 'var(--signal)',
            color: 'var(--paper)',
            padding: '4px 10px',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <span className="mono-label">Open</span>
          <IconArrowUpRight size={12} stroke={2.25} />
        </motion.div>

        {project.thumbnailUrl ? (
          <img src={project.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : null}
        {/* Render canvas thumbnail directly from data when no image yet — we have to fetch the plan
            which we don't here. For dashboard cards we rely on stored thumbnailUrl OR show a static silhouette. */}
        {!project.thumbnailUrl && project.status === 'complete' && (
          <ThumbnailFromSummary project={project} />
        )}
        {!project.thumbnailUrl && project.status !== 'complete' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px dashed var(--slate)',
              borderRadius: 6,
              color: 'var(--text-tertiary-light)',
            }}
            className="mono-label"
          >
            {project.status === 'generating' ? 'Generating...' : project.status === 'error' ? 'Error' : 'Draft'}
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '14px 16px 16px', position: 'relative' }}>
        <div className="t-subheading" style={{ color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {project.name}
        </div>
        <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginTop: 6, display: 'flex', gap: 6, alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          <span>{formatSqft(lotSqft)}</span>
          {project.costRangeLow !== null && project.costRangeHigh !== null && (
            <>
              <span>·</span>
              <span>{formatMoneyRange(project.costRangeLow, project.costRangeHigh, true)}</span>
            </>
          )}
          {project.zoneCode && (
            <>
              <span>·</span>
              <span>{project.zoneCode}</span>
            </>
          )}
        </div>
        <div className="t-body-small text-tertiary" style={{ marginTop: 4 }}>
          {project.city}, {project.state} · {formatProjectType(project.projectType)}
        </div>

        {/* Quick action menu (... button) */}
        <button
          onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-tertiary-light)',
            opacity: hovered ? 1 : 0,
            transition: 'opacity 0.2s',
            borderRadius: 6,
            cursor: 'pointer',
          }}
          className="pressable"
          aria-label="Project menu"
        >
          <IconDots size={16} stroke={2} />
        </button>
        {menuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: 36,
              right: 12,
              background: 'var(--graphite)',
              color: 'var(--text-primary-dark)',
              borderRadius: 8,
              padding: 4,
              minWidth: 160,
              zIndex: 10,
              boxShadow: '0 8px 32px rgba(14,23,38,0.18), inset 0 1px 0 rgba(247,244,237,0.06)',
            }}
          >
            <MenuItem icon={<IconCopy size={14} stroke={2} />} onClick={() => { setMenuOpen(false); duplicateProject(project.id); }}>Duplicate</MenuItem>
            <MenuItem icon={<IconShare3 size={14} stroke={2} />} onClick={() => { setMenuOpen(false); navigator.clipboard?.writeText(`${window.location.origin}/share/${project.shareSlug}`); }} disabled={!project.shareEnabled}>Copy share link</MenuItem>
            <div style={{ height: 1, background: 'var(--border-dark)', margin: '4px 0' }} />
            <MenuItem icon={<IconTrash size={14} stroke={2} />} danger onClick={() => { setMenuOpen(false); deleteProject(project.id); }}>Delete</MenuItem>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function MenuItem({ icon, children, onClick, danger, disabled }: { icon?: React.ReactNode; children: React.ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="pressable"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 10px',
        width: '100%',
        textAlign: 'left',
        fontSize: 13,
        borderRadius: 4,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        color: danger ? 'var(--ember)' : 'var(--text-primary-dark)',
        transition: 'background 120ms',
      }}
      onMouseEnter={(e) => !disabled && (e.currentTarget.style.background = 'var(--surface-hover-dark)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      {icon}
      {children}
    </button>
  );
}

// Renders the project's stored zones as a simple silhouette. We only have
// summary data on the dashboard, so for projects without a thumbnail URL we
// show a generic outline based on lot dimensions only.
function ThumbnailFromSummary({ project }: { project: ProjectSummary }) {
  const aspect = project.lotWidthFt / project.lotDepthFt;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          aspectRatio: aspect,
          maxWidth: '85%',
          maxHeight: '85%',
          width: aspect > 1 ? '85%' : 'auto',
          background: 'var(--paper)',
          border: '1.5px solid var(--ink)',
          borderRadius: 2,
          position: 'relative',
        }}
      >
        {/* Building silhouette */}
        <div style={{ position: 'absolute', top: '20%', left: '8%', right: '8%', height: '40%', background: 'var(--concrete)', border: '1px solid rgba(14,23,38,0.5)' }} />
        {/* Parking */}
        <div style={{ position: 'absolute', bottom: '15%', left: '8%', width: '40%', height: '20%', background: 'rgba(232,179,57,0.7)' }} />
        {/* Green */}
        <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: '40%', height: '20%', background: 'rgba(169,193,154,0.7)' }} />
      </div>
    </div>
  );
  // For full fidelity we'd render the SitePlanThumbnail with zones — but those aren't on summary.
  // The useless reference below silences unused-import warnings:
  void SitePlanThumbnail;
}
