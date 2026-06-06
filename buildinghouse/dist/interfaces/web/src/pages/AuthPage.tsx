import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '@mindstudio-ai/interface';
import { Button } from '../components/Button';
import { DigitInput } from '../components/DigitInput';
import { PlanForgeWordmark, PlanForgeMark } from '../components/Brand';
import { SitePlanCanvas } from '../components/SitePlanCanvas';
import type { Zone } from '../lib/types';

const SAMPLE_ZONES: Zone[] = [
  { type: 'setback', label: 'Front Setback', areaSqft: 1500, polygon: [{x:0,y:0},{x:80,y:0},{x:80,y:15},{x:0,y:15}] },
  { type: 'setback', label: 'Rear Setback', areaSqft: 1200, polygon: [{x:0,y:105},{x:80,y:105},{x:80,y:120},{x:0,y:120}] },
  { type: 'setback', label: 'Left Setback', areaSqft: 360, polygon: [{x:0,y:15},{x:5,y:15},{x:5,y:105},{x:0,y:105}] },
  { type: 'setback', label: 'Right Setback', areaSqft: 360, polygon: [{x:75,y:15},{x:80,y:15},{x:80,y:105},{x:75,y:105}] },
  { type: 'building', label: 'Building', areaSqft: 3000, polygon: [{x:5,y:15},{x:75,y:15},{x:75,y:65},{x:5,y:65}] },
  { type: 'parking', label: 'Parking', areaSqft: 1400, polygon: [{x:5,y:65},{x:75,y:65},{x:75,y:85},{x:5,y:85}] },
  { type: 'green', label: 'Green', areaSqft: 1400, polygon: [{x:5,y:85},{x:75,y:85},{x:75,y:105},{x:5,y:105}] },
];

export function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [verificationId, setVerificationId] = useState('');
  const [emailError, setEmailError] = useState('');
  const [codeState, setCodeState] = useState<'idle' | 'verifying' | 'error' | 'success'>('idle');
  const [codeError, setCodeError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendCode = async () => {
    setEmailError('');
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email.');
      return;
    }
    setSending(true);
    try {
      const { verificationId } = await auth.sendEmailCode(email.trim());
      setVerificationId(verificationId);
      setStep('code');
    } catch (err: any) {
      if (err?.code === 'rate_limited') {
        setEmailError('Too many attempts. Try again in a moment.');
      } else {
        setEmailError(err?.message || 'Couldn\'t send code.');
      }
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (code: string) => {
    setCodeState('verifying');
    setCodeError('');
    try {
      await auth.verifyEmailCode(verificationId, code);
      setCodeState('success');
      // Auth state change will trigger redirect via App.tsx
      setTimeout(() => navigate('/projects'), 1100);
    } catch (err: any) {
      setCodeState('error');
      if (err?.code === 'invalid_code') setCodeError("That code didn't match. Try again.");
      else if (err?.code === 'verification_expired') setCodeError('Code expired. Tap below to resend.');
      else if (err?.code === 'max_attempts_exceeded') setCodeError('Too many tries. Request a new code.');
      else setCodeError(err?.message || 'Verification failed.');
      setTimeout(() => setCodeState('idle'), 600);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <div
      className="auth-grid"
      style={{
        minHeight: '100dvh',
      }}
    >
      <style>{`
        .auth-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
        }
        .auth-grid .auth-brand {
          display: flex;
        }
        @media (max-width: 768px) {
          .auth-grid { grid-template-columns: 1fr; grid-template-rows: 240px 1fr; }
          .auth-grid .auth-brand { order: -1; padding: 32px !important; }
          .auth-grid .auth-form { padding: 32px 24px !important; }
        }
      `}</style>
      {/* Left: form */}
      <div
        className="auth-form"
        style={{
          background: 'var(--paper)',
          padding: '48px 48px 32px',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <a href="/" style={{ color: 'var(--ink)', alignSelf: 'flex-start' }}>
          <PlanForgeWordmark size="md" />
        </a>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 440, marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
          <AnimatePresence mode="wait">
            {step === 'email' ? (
              <motion.div
                key="email"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <h1 className="t-heading" style={{ fontSize: 36 }}>
                  {isSignup ? 'Plan your first site.' : 'Welcome back.'}
                </h1>
                <p className="t-body text-secondary" style={{ marginTop: 12, marginBottom: 32 }}>
                  {isSignup ? 'Free for your first 3 projects.' : 'Sign in to your projects.'}
                </p>

                <label className="field-label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendCode()}
                  data-error={!!emailError || undefined}
                  autoFocus
                  autoComplete="email"
                />
                <div style={{ minHeight: 22, marginTop: emailError ? 6 : 0 }}>
                  {emailError && <div className="field-error">{emailError}</div>}
                </div>

                <Button
                  variant="primary"
                  onClick={handleSendCode}
                  loading={sending}
                  fullWidth
                  style={{ marginTop: 18 }}
                >
                  Send code
                </Button>

                <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text-secondary-light)', textAlign: 'center' }}>
                  {isSignup ? (
                    <>Already have an account? <a href="/signin" style={{ color: 'var(--signal)' }}>Sign in</a></>
                  ) : (
                    <>New to PlanForge? <a href="/signup" style={{ color: 'var(--signal)' }}>Create an account</a></>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="code"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1], delay: 0.08 }}
              >
                <h1 className="t-heading" style={{ fontSize: 30 }}>Check your email</h1>
                <p className="t-body text-secondary" style={{ marginTop: 12, marginBottom: 32 }}>
                  We sent a code to{' '}
                  <span className="mono" style={{ fontSize: 14, color: 'var(--signal)', fontWeight: 500 }}>
                    {email}
                  </span>
                </p>

                <DigitInput onComplete={handleVerify} state={codeState} />

                <div style={{ minHeight: 20, marginTop: 12 }}>
                  {codeError && <div className="field-error">{codeError}</div>}
                  {codeState === 'success' && <div className="mono" style={{ color: 'var(--signal)' }}>Verified.</div>}
                </div>

                <button
                  onClick={() => { setStep('email'); setVerificationId(''); }}
                  className="pressable"
                  style={{ marginTop: 16, fontSize: 13, color: 'var(--text-tertiary-light)', cursor: 'pointer', alignSelf: 'flex-start' }}
                >
                  ← Use a different email
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ marginTop: 'auto', paddingTop: 32, fontSize: 11, color: 'var(--text-tertiary-light)', fontFamily: 'var(--font-mono)' }}>
            Tip: in dev, email <strong>remy@mindstudio.ai</strong> always accepts code <strong>123456</strong>.
          </div>
        </div>
      </div>

      {/* Right: brand surface */}
      <div className="surface-hero auth-brand" style={{ alignItems: 'center', justifyContent: 'center', padding: 48, position: 'relative', overflow: 'hidden' }}>
        <div style={{ width: '100%', maxWidth: 540, textAlign: 'center' }}>
          {isSignup ? (
            <>
              <div
                style={{
                  aspectRatio: '4 / 5',
                  margin: '0 auto',
                  border: '1px solid var(--border-dark)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  background: 'var(--paper)',
                  boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
                }}
              >
                <SitePlanCanvas
                  zones={SAMPLE_ZONES}
                  lotWidthFt={80}
                  lotDepthFt={120}
                  interactive={false}
                  animate
                  showDimensions={false}
                />
              </div>
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginTop: 32 }}>From a sentence to a labeled diagram.</div>
              <div className="t-heading" style={{ fontSize: 22, color: 'var(--text-primary-dark)', marginTop: 8, letterSpacing: '-0.02em' }}>In under a minute.</div>
            </>
          ) : (
            <>
              <PlanForgeMark size={120} color="var(--paper)" />
              <div className="mono-label" style={{ color: 'var(--text-tertiary-dark)', marginTop: 32, opacity: 0.7 }}>Plan with confidence.</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
