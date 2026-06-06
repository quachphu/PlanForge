import { useState, useRef, useEffect, type ClipboardEvent, type KeyboardEvent } from 'react';

interface DigitInputProps {
  length?: number;
  onComplete: (code: string) => void;
  state?: 'idle' | 'verifying' | 'error' | 'success';
  autoFocus?: boolean;
}

/**
 * Six-digit code entry. Auto-advance, paste-to-fill, error shake, success cascade.
 */
export function DigitInput({ length = 6, onComplete, state = 'idle', autoFocus = true }: DigitInputProps) {
  const [digits, setDigits] = useState<string[]>(Array(length).fill(''));
  const [shake, setShake] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) inputs.current[0]?.focus();
  }, [autoFocus]);

  // Trigger shake when state transitions to error
  useEffect(() => {
    if (state === 'error') {
      setShake(true);
      const t = setTimeout(() => setShake(false), 280);
      // Refocus the first box and select for retype
      setTimeout(() => {
        inputs.current[0]?.focus();
        inputs.current[0]?.select();
      }, 280);
      return () => clearTimeout(t);
    }
  }, [state]);

  // Reset on success/idle
  useEffect(() => {
    if (state === 'idle' && digits.some((d) => d !== '')) {
      setDigits(Array(length).fill(''));
    }
  }, [state, length, digits]);

  const setDigit = (i: number, val: string) => {
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (next.every((d) => d.length === 1)) onComplete(next.join(''));
  };

  const handleChange = (i: number, value: string) => {
    if (state === 'verifying' || state === 'success') return;
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length === 0) {
      setDigit(i, '');
      return;
    }
    // If multiple digits arrived (paste-like input or set-value automation),
    // distribute them starting at this index.
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let j = 0; j < cleaned.length && i + j < length; j++) {
        next[i + j] = cleaned[j];
      }
      setDigits(next);
      const lastIdx = Math.min(i + cleaned.length - 1, length - 1);
      if (next.every((d) => d.length === 1)) {
        onComplete(next.join(''));
      } else {
        setTimeout(() => inputs.current[Math.min(lastIdx + 1, length - 1)]?.focus(), 40);
      }
      return;
    }
    // Single digit
    setDigit(i, cleaned);
    if (i < length - 1) {
      setTimeout(() => inputs.current[i + 1]?.focus(), 40);
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = '';
      setDigits(next);
      inputs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && i > 0) {
      inputs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight' && i < length - 1) {
      inputs.current[i + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (text.length === 0) return;
    const next = Array(length).fill('').map((_, idx) => text[idx] ?? '');
    setDigits(next);
    if (next.every((d) => d.length === 1)) {
      onComplete(next.join(''));
    } else {
      const lastFilled = next.findIndex((d) => !d);
      inputs.current[lastFilled]?.focus();
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: 10,
        animation: shake ? 'codeShake 280ms linear' : undefined,
      }}
    >
      <style>{`
        @keyframes codeShake {
          0% { transform: translateX(0); }
          16% { transform: translateX(-6px); }
          33% { transform: translateX(6px); }
          50% { transform: translateX(-4px); }
          66% { transform: translateX(4px); }
          83% { transform: translateX(-2px); }
          100% { transform: translateX(0); }
        }
      `}</style>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          disabled={state === 'verifying' || state === 'success'}
          style={{
            width: 56,
            height: 64,
            border: state === 'error' ? '1.5px solid var(--ember)' :
                    state === 'success' ? '2px solid var(--signal)' :
                    digit ? '1.5px solid var(--ink)' : '1.5px solid var(--slate)',
            borderRadius: 6,
            background: state === 'success' ? 'color-mix(in oklch, var(--signal) 8%, var(--paper))' : 'var(--paper)',
            fontFamily: 'var(--font-mono)',
            fontSize: 28,
            fontWeight: 500,
            textAlign: 'center',
            color: 'var(--text-primary-light)',
            outline: 'none',
            transition: 'border var(--d-fast) var(--ease-out), background var(--d-base) var(--ease-out), box-shadow var(--d-fast) var(--ease-out)',
            // Cascade on success: each box gets a delay
            transitionDelay: state === 'success' ? `${i * 0.15}s` : '0s',
          }}
          onFocus={(e) => {
            if (state === 'idle') {
              e.target.style.boxShadow = '0 0 0 4px var(--signal-glow)';
              e.target.style.borderColor = 'var(--signal)';
            }
          }}
          onBlur={(e) => {
            if (state === 'idle') {
              e.target.style.boxShadow = '';
              e.target.style.borderColor = digits[i] ? 'var(--ink)' : 'var(--slate)';
            }
          }}
        />
      ))}
    </div>
  );
}
