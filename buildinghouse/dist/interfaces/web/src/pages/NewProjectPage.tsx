import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import TextareaAutosize from 'react-textarea-autosize';
import { IconArrowLeft, IconHome2, IconBuildingStore, IconBuildingFactory, IconSchool, IconBuildingCommunity } from '@tabler/icons-react';
import { useStore } from '../store';
import { Button } from '../components/Button';
import type { ProjectType, USState, Metro } from '../lib/types';
import { api } from '../lib/api';

const PROJECT_TYPES: { value: ProjectType; label: string; icon: any; sample: string }[] = [
  { value: 'residential', label: 'Residential', icon: IconHome2, sample: 'A 4-unit apartment complex with parking, green space, and a small community area.' },
  { value: 'commercial', label: 'Commercial', icon: IconBuildingStore, sample: 'A small retail strip with 3 storefronts and a parking lot.' },
  { value: 'mixed-use', label: 'Mixed-use', icon: IconBuildingCommunity, sample: 'A four-story mixed-use building with retail on the ground floor and apartments above.' },
  { value: 'industrial', label: 'Industrial', icon: IconBuildingFactory, sample: 'A light industrial warehouse with truck loading, employee parking, and a small office.' },
  { value: 'educational', label: 'Educational', icon: IconSchool, sample: 'A small private elementary school with classrooms, a multi-purpose room, and a playground.' },
];

export function NewProjectPage() {
  const [, navigate] = useLocation();
  const regional = useStore((s) => s.regional);
  const createProject = useStore((s) => s.createProject);
  const pushToast = useStore((s) => s.pushToast);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [lotWidthFt, setLotWidthFt] = useState('');
  const [lotDepthFt, setLotDepthFt] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('residential');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const lotSqft = (Number(lotWidthFt) || 0) * (Number(lotDepthFt) || 0);
  const matchedMetro = regional?.metros.find(
    (m: Metro) => m.city.toLowerCase() === city.trim().toLowerCase() && m.state === state,
  );

  const handleSubmit = async () => {
    const errs: Record<string, string> = {};
    if (!city.trim()) errs.city = 'City is required.';
    if (!state) errs.state = 'State is required.';
    const w = Number(lotWidthFt);
    const d = Number(lotDepthFt);
    if (!w || w < 20 || w > 5000) errs.lotWidthFt = '20 to 5,000 feet.';
    if (!d || d < 20 || d > 5000) errs.lotDepthFt = '20 to 5,000 feet.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const projectId = await createProject({
        name: name.trim() || undefined,
        city: city.trim(),
        state,
        lotWidthFt: w,
        lotDepthFt: d,
        projectType,
        description: description.trim(),
      });
      // Kick off generation in the background — don't await, navigate immediately
      api.generateProjectPlan(
        { projectId },
        {
          stream: true,
          onStreamData: () => {}, // events also picked up in project view via polling
        },
      ).catch((err) => {
        console.error('Generation failed:', err);
      });
      navigate(`/projects/${projectId}`);
    } catch (err: any) {
      if (err?.code === 'tier_limit_exceeded') {
        pushToast({ type: 'error', title: 'Project limit reached', caption: err.message });
      } else {
        pushToast({ type: 'error', title: 'Couldn\'t create project', caption: err?.message });
      }
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: 'var(--paper)', minHeight: '100dvh', padding: '32px 24px 64px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <button
          onClick={() => navigate('/projects')}
          className="pressable"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary-light)', cursor: 'pointer', marginBottom: 32 }}
        >
          <IconArrowLeft size={14} stroke={2} />
          Back to projects
        </button>

        <div className="mono-label" style={{ color: 'var(--text-tertiary-light)', marginBottom: 8 }}>New Project</div>
        <h1 className="t-heading" style={{ marginBottom: 32 }}>Tell us about your site.</h1>

        <div style={{ background: 'var(--bone)', border: '1px solid var(--border-light)', borderRadius: 14, padding: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Field label="Project name (optional)">
              <input
                className="input"
                placeholder="Untitled project"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 12 }}>
              <Field label="City" error={errors.city}>
                <input
                  className="input"
                  placeholder="e.g. Austin"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  list="city-suggestions"
                  data-error={!!errors.city || undefined}
                />
                <datalist id="city-suggestions">
                  {regional?.metros.filter((m) => !state || m.state === state).map((m) => (
                    <option key={`${m.city}-${m.state}`} value={m.city} />
                  ))}
                </datalist>
              </Field>
              <Field label="State" error={errors.state}>
                <select
                  className="input"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  data-error={!!errors.state || undefined}
                  style={{ paddingRight: 8 }}
                >
                  <option value="">—</option>
                  {regional?.states.map((s: USState) => (
                    <option key={s.code} value={s.code}>{s.code}</option>
                  ))}
                </select>
              </Field>
            </div>

            {matchedMetro && (
              <div className="mono-label" style={{ color: 'var(--text-tertiary-light)' }}>
                Regional cost factor: {matchedMetro.multiplier > 1 ? '+' : ''}{Math.round((matchedMetro.multiplier - 1) * 100)}% vs. national
              </div>
            )}

            <Field label="Lot dimensions (feet)">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 24px 1fr', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  placeholder="Width"
                  type="number"
                  value={lotWidthFt}
                  onChange={(e) => setLotWidthFt(e.target.value)}
                  data-error={!!errors.lotWidthFt || undefined}
                />
                <div style={{ textAlign: 'center', color: 'var(--text-tertiary-light)' }}>×</div>
                <input
                  className="input"
                  placeholder="Depth"
                  type="number"
                  value={lotDepthFt}
                  onChange={(e) => setLotDepthFt(e.target.value)}
                  data-error={!!errors.lotDepthFt || undefined}
                />
              </div>
              {(errors.lotWidthFt || errors.lotDepthFt) && (
                <div className="field-error">{errors.lotWidthFt || errors.lotDepthFt}</div>
              )}
              {lotSqft > 0 && (
                <div className="field-help mono">{lotSqft.toLocaleString()} sf</div>
              )}
            </Field>

            <Field label="Project type">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
                {PROJECT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setProjectType(t.value)}
                    className="pressable"
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      border: `1.5px solid ${projectType === t.value ? 'var(--signal)' : 'var(--border-light)'}`,
                      background: projectType === t.value ? 'var(--signal-soft)' : 'var(--paper)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      cursor: 'pointer',
                      transition: 'border-color 160ms var(--ease-out), background 160ms var(--ease-out), transform 80ms var(--ease-out)',
                      boxShadow: projectType === t.value ? '0 0 0 4px var(--signal-glow)' : 'none',
                    }}
                  >
                    <t.icon size={22} stroke={1.5} style={{ color: projectType === t.value ? 'var(--signal)' : 'var(--text-secondary-light)', transition: 'color 160ms' }} />
                    <span style={{ fontSize: 12, fontWeight: 500, color: projectType === t.value ? 'var(--ink)' : 'var(--text-secondary-light)' }}>{t.label}</span>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Description" hint="Describe what you want to build, in plain language.">
              <TextareaAutosize
                minRows={4}
                className="input input-textarea"
                placeholder={PROJECT_TYPES.find((t) => t.value === projectType)?.sample}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>

            <Button variant="primary" loading={submitting} onClick={handleSubmit} fullWidth>
              Generate plan
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {hint && !error && <div className="field-help">{hint}</div>}
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}
