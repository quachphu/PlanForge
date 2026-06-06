import { useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useHouseStore from '../../store/houseStore';
import { parseHouse } from '../../api/parseHouse';
import { autoLayoutRooms } from '../../utils/roomLayout';
import { Button } from '../UI/Button';

const EXAMPLE_PROMPTS = [
  '3BR farmhouse with open kitchen and wraparound porch',
  'Modern 2BR condo with home office and rooftop deck',
  'Luxury 4BR with pool, theater room, and chef\'s kitchen',
  '5-bed craftsman with master suite, 3-car garage, sunroom',
];

export function InputPanel() {
  const {
    userPrompt, setUserPrompt,
    isGenerating, setIsGenerating,
    setHouseData, setError, error,
    houseData, reset,
  } = useHouseStore();

  const [rows, setRows] = useState(4);

  async function handleGenerate() {
    if (!userPrompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    try {
      const data = await parseHouse(userPrompt);
      // Auto-layout rooms
      data.house.rooms = autoLayoutRooms(data.house.rooms);
      setHouseData(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed. Check your API key.');
    } finally {
      setIsGenerating(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
  }

  return (
    <div className="flex flex-col h-full p-6 gap-5 overflow-y-auto">
      {/* Logo */}
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#E8D5B0]">
          HomeForge
        </h1>
        <p className="text-xs font-mono text-[#6B7280] mt-0.5 uppercase tracking-widest">
          Dream home, instantly designed
        </p>
      </div>

      {/* Description */}
      <p className="text-sm text-[#9CA3AF] leading-relaxed">
        Describe your dream home in plain English. Get an interactive 2D floor plan
        and walkthrough-ready 3D model — no architect required.
      </p>

      {/* Textarea */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold text-[#6B7280] uppercase tracking-widest">
          Describe your home
        </label>
        <textarea
          value={userPrompt}
          onChange={(e) => {
            setUserPrompt(e.target.value);
            const lines = e.target.value.split('\n').length;
            setRows(Math.max(4, Math.min(lines + 2, 10)));
          }}
          onKeyDown={handleKeyDown}
          rows={rows}
          placeholder="e.g. I want a 3-bedroom house with an open-concept kitchen and living room, master suite with walk-in closet, 2-car garage, sunroom, and a backyard patio..."
          className="w-full bg-[#1A1D26] border border-white/10 rounded-lg p-3 text-sm text-[#F0EDE8] placeholder-[#4B5563] resize-none focus:outline-none focus:ring-1 focus:ring-[#E8D5B0]/40 focus:border-[#E8D5B0]/30 transition-all leading-relaxed"
        />
        <p className="text-xs text-[#4B5563]">⌘ + Enter to generate</p>
      </div>

      {/* Example chips */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono font-semibold text-[#4B5563] uppercase tracking-widest">
          Examples
        </span>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => setUserPrompt(p)}
              className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-[#9CA3AF] hover:border-[#E8D5B0]/40 hover:text-[#E8D5B0] transition-all duration-150 bg-white/3"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <div className="flex gap-3">
        <Button
          variant="primary"
          size="lg"
          loading={isGenerating}
          onClick={handleGenerate}
          disabled={!userPrompt.trim()}
          className="flex-1"
        >
          <Sparkles size={16} />
          Generate Floor Plan
        </Button>
        {houseData && (
          <button
            onClick={reset}
            className="p-3 rounded-lg border border-white/10 text-[#6B7280] hover:text-[#F0EDE8] hover:border-white/20 transition-all"
            title="Reset"
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 p-4 bg-[#E8D5B0]/5 border border-[#E8D5B0]/15 rounded-lg"
          >
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[#E8D5B0]"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                />
              ))}
            </div>
            <span className="text-xs font-mono text-[#E8D5B0]">
              Claude is drafting your floor plan...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* House summary after generation */}
      <AnimatePresence>
        {houseData && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-auto p-4 bg-[#1A1D26] border border-white/10 rounded-xl space-y-3"
          >
            <div className="text-xs font-mono font-semibold text-[#E8D5B0] uppercase tracking-widest">
              Generated Plan
            </div>
            <div className="text-sm text-[#9CA3AF] leading-relaxed">
              {houseData.house.description}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Stat label="Total Area" value={`${houseData.house.totalSqFt.toLocaleString()} sqft`} />
              <Stat label="Rooms" value={`${houseData.house.rooms.length}`} />
              <Stat label="Style" value={houseData.house.style} />
              <Stat label="Stories" value={`${houseData.house.stories}`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-mono text-[#4B5563] uppercase tracking-wider">{label}</div>
      <div className="text-sm font-semibold text-[#F0EDE8] mt-0.5 capitalize">{value}</div>
    </div>
  );
}
