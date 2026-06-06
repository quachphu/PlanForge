import { useLocation } from 'wouter';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { IconArrowRight, IconBuildingSkyscraper, IconCalculator, IconRuler } from '@tabler/icons-react';
import { Button } from '../components/Button';
import { PlanForgeWordmark } from '../components/Brand';
import { SitePlanCanvas } from '../components/SitePlanCanvas';
import type { Zone } from '../lib/types';

const SAMPLE_ZONES: Zone[] = [
  { type: 'setback', label: 'Front Setback', areaSqft: 2000, polygon: [{x:0,y:0},{x:100,y:0},{x:100,y:20},{x:0,y:20}] },
  { type: 'setback', label: 'Rear Setback', areaSqft: 1500, polygon: [{x:0,y:135},{x:100,y:135},{x:100,y:150},{x:0,y:150}] },
  { type: 'setback', label: 'Left Setback', areaSqft: 575, polygon: [{x:0,y:20},{x:5,y:20},{x:5,y:135},{x:0,y:135}] },
  { type: 'setback', label: 'Right Setback', areaSqft: 575, polygon: [{x:95,y:20},{x:100,y:20},{x:100,y:135},{x:95,y:135}] },
  { type: 'building', label: 'Apartment Building', areaSqft: 4950, polygon: [{x:5,y:20},{x:95,y:20},{x:95,y:75},{x:5,y:75}] },
  { type: 'walkway', label: 'Walkway', areaSqft: 80, polygon: [{x:46,y:75},{x:54,y:75},{x:54,y:85},{x:46,y:85}] },
  { type: 'parking', label: 'Parking', areaSqft: 1620, polygon: [{x:5,y:85},{x:95,y:85},{x:95,y:103},{x:5,y:103}] },
  { type: 'green', label: 'Garden', areaSqft: 2880, polygon: [{x:5,y:103},{x:95,y:103},{x:95,y:135},{x:5,y:135}] },
];

export function LandingPage() {
  const [, navigate] = useLocation();
  return (
    <div style={{ background: 'var(--paper)', color: 'var(--text-primary-light)', minHeight: '100dvh' }}>
      {/* Top nav */}
      <Nav />

      {/* Hero */}
      <section
        className="surface-hero"
        style={{
          minHeight: '92dvh',
          display: 'flex',
          alignItems: 'center',
          padding: 'clamp(80px, 12vw, 120px) clamp(20px, 4vw, 32px) clamp(48px, 6vw, 64px)',
          position: 'relative',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <div
            className="mono-label"
            style={{ color: 'var(--plot)', marginBottom: 24, opacity: 0, animation: 'fadeUp 600ms var(--ease-out) 100ms forwards' }}
          >
            Urban Planning, Reimagined
          </div>
          <h1
            className="t-display"
            style={{
              maxWidth: 1000,
              opacity: 0,
              animation: 'fadeUp 700ms var(--ease-out) 250ms forwards',
              whiteSpace: 'normal',
              fontSize: 'clamp(40px, 7vw, 96px)',
            }}
          >
            From idea to site plan <span style={{ color: 'var(--plot)' }}>in&nbsp;minutes.</span>
          </h1>
          <p
            className="t-body"
            style={{
              maxWidth: 600,
              fontSize: 19,
              color: 'var(--text-secondary-dark)',
              marginTop: 24,
              opacity: 0,
              animation: 'fadeUp 600ms var(--ease-out) 400ms forwards',
            }}
          >
            Describe a plot of land and what you want to build. Get a labeled site plan, regional cost estimate, and zoning notes in under a minute.
          </p>
          <div
            style={{ display: 'flex', gap: 12, marginTop: 40, flexWrap: 'wrap', opacity: 0, animation: 'fadeUp 600ms var(--ease-out) 550ms forwards' }}
          >
            <Button variant="primary" onClick={() => navigate('/signup')}>
              Generate your first plan
              <IconArrowRight size={16} stroke={2} />
            </Button>
            <Button variant="secondary" dark onClick={() => navigate('/signin')}>
              Sign in
            </Button>
          </div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            style={{
              marginTop: 80,
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid var(--border-dark)',
              background: 'var(--paper)',
              maxWidth: 1100,
              aspectRatio: '16 / 9',
              position: 'relative',
              boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
            }}
          >
            <SitePlanCanvas
              zones={SAMPLE_ZONES}
              lotWidthFt={100}
              lotDepthFt={150}
              interactive={false}
              animate
            />
            {/* Floating stats card */}
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                right: 24,
                background: 'var(--graphite)',
                color: 'var(--text-primary-dark)',
                borderRadius: 10,
                padding: '14px 18px',
                minWidth: 220,
                boxShadow: '0 8px 32px rgba(0,0,0,0.32), inset 0 1px 0 rgba(247,244,237,0.06)',
              }}
            >
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginBottom: 6 }}>Estimated cost</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 500, color: 'var(--plot)' }}>$1.0M — $1.4M</div>
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginTop: 8 }}>Austin, TX · R-3</div>
            </div>
          </motion.div>
        </div>
        <style>{`
          @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
      </section>

      {/* How it works */}
      <HowItWorks />

      {/* Built for */}
      <BuiltFor />

      {/* Final CTA */}
      <section style={{ padding: '120px 32px', textAlign: 'center', borderTop: '1px solid var(--border-light)' }}>
        <h2 className="t-heading" style={{ fontSize: 56, maxWidth: 800, margin: '0 auto', letterSpacing: '-0.03em' }}>
          Plan your first site today.
        </h2>
        <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button variant="primary" onClick={() => navigate('/signup')}>Generate your first plan</Button>
        </div>
        <div className="t-body-small text-tertiary" style={{ marginTop: 16 }}>Free for your first 3 projects.</div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}

function Nav() {
  const [, navigate] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        padding: '20px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: scrolled ? 'color-mix(in oklch, var(--ink) 80%, transparent)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border-dark)' : '1px solid transparent',
        transition: 'background 200ms, border-color 200ms',
        color: 'var(--text-primary-dark)',
      }}
    >
      <a href="/" style={{ color: 'inherit' }}>
        <PlanForgeWordmark size="md" />
      </a>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          onClick={() => navigate('/signin')}
          className="pressable"
          style={{
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--text-secondary-dark)',
            cursor: 'pointer',
            borderRadius: 6,
          }}
        >
          Sign in
        </button>
        <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>Get started</Button>
      </div>
    </nav>
  );
}

function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const features = [
    { icon: IconRuler, title: 'Describe what you want to build', body: 'A few words about your lot and your project. PlanForge drafts a labeled site plan that fits real-world setbacks and parking minimums.' },
    { icon: IconBuildingSkyscraper, title: 'See it on your land', body: 'Buildings, parking, green space, walkways. All to scale, all labeled, ready to share with a contractor or instructor.' },
    { icon: IconCalculator, title: 'Real costs, regionally adjusted', body: 'Foundation, structure, MEP, finishes, site work, contingency. Adjusted to your city\'s construction rates.' },
  ];
  return (
    <section style={{ padding: '120px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginBottom: 16 }}>How it works</div>
      <h2 className="t-heading" style={{ fontSize: 44, maxWidth: 800, letterSpacing: '-0.025em' }}>
        From a sentence to a plan, in three motions.
      </h2>

      <div
        ref={ref}
        style={{ marginTop: 64, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}
      >
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.4, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <f.icon size={28} stroke={1.5} style={{ color: 'var(--signal)', marginBottom: 16 }} />
            <h3 className="t-subheading" style={{ marginBottom: 8 }}>{f.title}</h3>
            <p className="t-body text-secondary" style={{ maxWidth: 360 }}>{f.body}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
        style={{
          marginTop: 80,
          aspectRatio: '16 / 9',
          background: 'var(--paper)',
          borderRadius: 14,
          border: '1px solid var(--border-light)',
          overflow: 'hidden',
        }}
      >
        <SitePlanCanvas zones={SAMPLE_ZONES} lotWidthFt={100} lotDepthFt={150} interactive={false} showDimensions={false} />

      </motion.div>
    </section>
  );
}

function BuiltFor() {
  const audiences = [
    { label: 'Architects', body: 'Sketch concepts faster. Get to a credible site plan and budget before the first client meeting.' },
    { label: 'Students', body: 'Learn how planning, code, and cost interact. PlanForge writes notes a planner would write.' },
    { label: 'Contractors & Developers', body: 'Pre-screen sites in seconds. Costs adjusted to your region, not stale national averages.' },
  ];
  return (
    <section style={{ padding: '120px 32px', borderTop: '1px solid var(--border-light)', background: 'var(--bone)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginBottom: 16 }}>Built for</div>
        <h2 className="t-heading" style={{ fontSize: 44, maxWidth: 800, letterSpacing: '-0.025em' }}>
          Three audiences. One precise tool.
        </h2>
        <div style={{ marginTop: 64, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 48 }}>
          {audiences.map((a) => (
            <div key={a.label}>
              <div className="mono-label" style={{ color: 'var(--plot)', marginBottom: 12 }}>{a.label}</div>
              <p className="t-body" style={{ color: 'var(--text-primary-light)', lineHeight: 1.55 }}>{a.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      style={{
        padding: '48px 32px 32px',
        background: 'var(--ink)',
        color: 'var(--text-tertiary-dark)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}
    >
      <PlanForgeWordmark size="sm" />
      <div className="mono-label">© 2026 PlanForge</div>
    </footer>
  );
}
