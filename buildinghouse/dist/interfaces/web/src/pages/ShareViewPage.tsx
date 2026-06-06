import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { IconArrowUpRight } from '@tabler/icons-react';
import { api } from '../lib/api';
import { SitePlanCanvas } from '../components/SitePlanCanvas';
import { CostPanel } from '../components/CostPanel';
import { ZoningSidebar } from '../components/ZoningSidebar';
import { Button } from '../components/Button';
import { PlanForgeWordmark } from '../components/Brand';
import type { Zone, CostEstimate, ZoningNotes } from '../lib/types';

export function ShareViewPage({ slug }: { slug: string }) {
  const [, navigate] = useLocation();
  const [data, setData] = useState<{
    project: { id: string; name: string; city: string; state: string; lotWidthFt: number; lotDepthFt: number; projectType: string; description: string; createdAt: number };
    plan: { sitePlan: Zone[]; costEstimate: CostEstimate; zoningNotes: ZoningNotes; thumbnailUrl: string | null; validationWarning: string | null };
  } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSharedProject({ shareSlug: slug })
      .then((result) => {
        setData({
          project: result.project as any,
          plan: {
            sitePlan: (result.plan as any).sitePlan as Zone[],
            costEstimate: (result.plan as any).costEstimate as CostEstimate,
            zoningNotes: (result.plan as any).zoningNotes as ZoningNotes,
            thumbnailUrl: result.plan.thumbnailUrl,
            validationWarning: result.plan.validationWarning,
          },
        });
      })
      .catch((err) => setError(err?.message || 'This plan is not shared right now.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div style={{ minHeight: '100dvh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="mono-label" style={{ color: 'var(--text-tertiary-light)' }}>Loading...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="surface-hero" style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 24, color: 'var(--text-primary-dark)' }}>
        <h1 className="t-heading">This plan isn't shared right now.</h1>
        <Button variant="primary" onClick={() => navigate('/')}>Make your own at PlanForge</Button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateRows: '60px 1fr', height: '100dvh', overflow: 'hidden' }}>
      {/* Top bar */}
      <header style={{ background: 'var(--ink)', color: 'var(--text-primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', borderBottom: '1px solid var(--border-dark)' }}>
        <a href="/" style={{ color: 'inherit' }}>
          <PlanForgeWordmark size="sm" />
        </a>
        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <div className="t-subheading" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400, margin: '0 auto' }}>{data.project.name}</div>
          <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)' }}>{data.project.city}, {data.project.state}</div>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
          Make your own <IconArrowUpRight size={12} stroke={2.25} />
        </Button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', overflow: 'hidden' }}>
        {/* Center column */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ flex: 1, background: 'var(--paper)', position: 'relative', padding: 32 }}>
            <SitePlanCanvas
              zones={data.plan.sitePlan}
              lotWidthFt={data.project.lotWidthFt}
              lotDepthFt={data.project.lotDepthFt}
              interactive
              watermark
            />
            {/* "VIEW ONLY" badge */}
            <div style={{ position: 'absolute', bottom: 24, right: 24, background: 'var(--graphite)', color: 'var(--text-tertiary-dark)', padding: '6px 12px', borderRadius: 999 }}>
              <span className="mono-label">View Only</span>
            </div>
          </div>
          <CostPanel estimate={data.plan.costEstimate} />
        </div>

        {/* Right zoning sidebar */}
        <aside style={{ background: 'var(--bone)', borderLeft: '1px solid var(--border-light)', overflow: 'hidden' }}>
          <ZoningSidebar zoning={data.plan.zoningNotes} />
        </aside>
      </div>
    </div>
  );
}
