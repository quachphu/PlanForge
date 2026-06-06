import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import useHouseStore from './store/houseStore';
import { InputPanel } from './components/InputPanel';
import { FloorPlan2D } from './components/FloorPlan2D';
import { Walkthrough3D } from './components/Walkthrough3D';
import { StylePicker } from './components/StylePicker';
import { CostPanel } from './components/CostPanel';
import { ExportPanel } from './components/ExportPanel';
import { ViewToggle } from './components/UI/ViewToggle';

export function App() {
  const { viewMode, setViewMode, houseData } = useHouseStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const measureCanvas = useCallback(() => {
    if (canvasRef.current) {
      setCanvasSize({
        width: canvasRef.current.clientWidth,
        height: canvasRef.current.clientHeight,
      });
    }
  }, []);

  useEffect(() => {
    measureCanvas();
    const ro = new ResizeObserver(measureCanvas);
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, [measureCanvas]);

  return (
    <div className="homeforge-root" style={{ display: 'flex', height: '100dvh', width: '100%', background: '#0F1117', color: '#F0EDE8', fontFamily: "'DM Sans', system-ui, sans-serif", overflow: 'hidden' }}>
      {/* Blueprint grid background */}
      <div
        style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: `
            linear-gradient(rgba(74, 158, 255, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(74, 158, 255, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      {/* ── Left panel (35%) ── */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        style={{
          width: '35%',
          minWidth: 320,
          maxWidth: 480,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          background: '#0F1117',
          position: 'relative',
          zIndex: 1,
          overflowY: 'auto',
        }}
      >
        <InputPanel />

        {/* Cost + export at bottom, only when data exists */}
        <AnimatePresence>
          {houseData && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                padding: '0 24px 24px',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                marginTop: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ paddingTop: 20 }}>
                <CostPanel />
              </div>
              <ExportPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* ── Right panel (65%) ── */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', zIndex: 1 }}>
        {/* View toggle */}
        {houseData && (
          <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 20 }}>
            <ViewToggle mode={viewMode} onChange={setViewMode} />
          </div>
        )}

        {/* Canvas area */}
        <div ref={canvasRef} className="floor-plan-stage" style={{ width: '100%', height: '100%', position: 'relative' }}>
          <AnimatePresence mode="wait">
            {viewMode === '2d' ? (
              <motion.div
                key="2d"
                initial={{ opacity: 0, rotateY: -15 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: 15 }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                style={{ position: 'absolute', inset: 0 }}
              >
                <FloorPlan2D
                  containerWidth={canvasSize.width}
                  containerHeight={canvasSize.height}
                />
              </motion.div>
            ) : (
              <motion.div
                key="3d"
                initial={{ opacity: 0, rotateY: 15 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: -15 }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                style={{ position: 'absolute', inset: 0 }}
              >
                <Walkthrough3D />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Style picker panel slides in from right */}
          <StylePicker />
        </div>

        {/* Empty state illustration */}
        {!houseData && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column', gap: 16, pointerEvents: 'none',
          }}>
            <BlueprintIllustration />
            <p style={{ fontSize: 13, color: '#4B5563', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.04em' }}>
              Your floor plan will appear here
            </p>
          </div>
        )}
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1A1D26',
            color: '#F0EDE8',
            border: '1px solid rgba(255,255,255,0.10)',
            fontFamily: "'DM Sans', system-ui",
            fontSize: 13,
          },
        }}
      />
    </div>
  );
}

function BlueprintIllustration() {
  return (
    <svg width="220" height="180" viewBox="0 0 220 180" fill="none" opacity={0.15}>
      {/* Outer lot */}
      <rect x="10" y="10" width="200" height="160" stroke="#4A9EFF" strokeWidth="1" strokeDasharray="4 4" />
      {/* Rooms */}
      <rect x="20" y="20" width="80" height="60" stroke="#4A9EFF" strokeWidth="1" />
      <rect x="110" y="20" width="90" height="60" stroke="#4A9EFF" strokeWidth="1" />
      <rect x="20" y="90" width="50" height="70" stroke="#4A9EFF" strokeWidth="1" />
      <rect x="80" y="90" width="60" height="70" stroke="#4A9EFF" strokeWidth="1" />
      <rect x="150" y="90" width="50" height="70" stroke="#4A9EFF" strokeWidth="1" />
      {/* Labels */}
      <text x="60" y="54" fill="#4A9EFF" fontSize="9" fontFamily="monospace" textAnchor="middle">Living</text>
      <text x="155" y="54" fill="#4A9EFF" fontSize="9" fontFamily="monospace" textAnchor="middle">Kitchen</text>
      <text x="45" y="129" fill="#4A9EFF" fontSize="9" fontFamily="monospace" textAnchor="middle">Bed 1</text>
      <text x="110" y="129" fill="#4A9EFF" fontSize="9" fontFamily="monospace" textAnchor="middle">Bed 2</text>
      <text x="175" y="129" fill="#4A9EFF" fontSize="9" fontFamily="monospace" textAnchor="middle">Bath</text>
      {/* Door arcs */}
      <path d="M 20 80 Q 20 90 30 90" stroke="#E8D5B0" strokeWidth="0.8" fill="none" />
      <path d="M 110 80 Q 110 90 120 90" stroke="#E8D5B0" strokeWidth="0.8" fill="none" />
      {/* Compass */}
      <line x1="195" y1="18" x2="195" y2="10" stroke="#E8D5B0" strokeWidth="1" />
      <text x="195" y="22" fill="#E8D5B0" fontSize="7" fontFamily="monospace" textAnchor="middle">N</text>
    </svg>
  );
}
