import { motion, AnimatePresence } from 'framer-motion';
import { X, Paintbrush } from 'lucide-react';
import useHouseStore from '../../store/houseStore';

export const STYLES = [
  {
    id: 'modern',
    label: 'Modern',
    desc: 'Clean lines, neutral tones',
    colors: { wall: '#F5F5F0', floor: '#8B7355', accent: '#2C2C2C' },
  },
  {
    id: 'farmhouse',
    label: 'Farmhouse',
    desc: 'Shiplap walls, warm wood',
    colors: { wall: '#FEFEF8', floor: '#C4A882', accent: '#5C4033' },
  },
  {
    id: 'midcentury',
    label: 'Mid-Century',
    desc: 'Retro furniture, warm tones',
    colors: { wall: '#FFF8E7', floor: '#8B6914', accent: '#D4622A' },
  },
  {
    id: 'industrial',
    label: 'Industrial',
    desc: 'Exposed brick, metal accents',
    colors: { wall: '#E8E4DF', floor: '#696969', accent: '#B8860B' },
  },
  {
    id: 'luxury',
    label: 'Luxury',
    desc: 'Marble, gold, high-end finishes',
    colors: { wall: '#F8F4EE', floor: '#2C1810', accent: '#D4AF37' },
  },
];

export function StylePicker() {
  const { selectedRoomId, setSelectedRoomId, houseData, roomStyles, setRoomStyle } = useHouseStore();

  const room = houseData?.house.rooms.find((r) => r.id === selectedRoomId);
  const currentStyle = selectedRoomId ? roomStyles[selectedRoomId] : null;

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          key="style-picker"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          className="absolute top-0 right-0 h-full w-72 bg-[#0F1117]/95 border-l border-white/10 flex flex-col z-20 backdrop-blur-sm"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 text-[#E8D5B0]">
                <Paintbrush size={14} />
                <span className="text-sm font-semibold">Room Style</span>
              </div>
              <div className="text-xs text-[#6B7280] font-mono mt-0.5">{room.name}</div>
            </div>
            <button
              onClick={() => setSelectedRoomId(null)}
              className="p-1.5 rounded-md text-[#6B7280] hover:text-[#F0EDE8] hover:bg-white/5 transition-all"
            >
              <X size={16} />
            </button>
          </div>

          {/* Room info */}
          <div className="px-4 py-3 border-b border-white/5">
            <div className="grid grid-cols-2 gap-2">
              <InfoItem label="Dimensions" value={`${room.width}′ × ${room.height}′`} />
              <InfoItem label="Area" value={`${room.width * room.height} sqft`} />
            </div>
            {room.features.length > 0 && (
              <div className="mt-3">
                <div className="text-xs font-mono text-[#4B5563] uppercase tracking-widest mb-1.5">Features</div>
                <div className="flex flex-wrap gap-1.5">
                  {room.features.map((f) => (
                    <span key={f} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#9CA3AF]">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Style cards */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <div className="text-xs font-mono text-[#4B5563] uppercase tracking-widest mb-3">
              Choose a style
            </div>
            {STYLES.map((style) => {
              const isActive = currentStyle === style.id;
              return (
                <motion.button
                  key={style.id}
                  onClick={() => setRoomStyle(room.id, style.id)}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    isActive
                      ? 'border-[#E8D5B0]/60 bg-[#E8D5B0]/8'
                      : 'border-white/8 bg-white/3 hover:border-white/15 hover:bg-white/5'
                  }`}
                >
                  {/* Swatches */}
                  <div className="flex gap-1 flex-shrink-0">
                    {Object.values(style.colors).map((c, i) => (
                      <div
                        key={i}
                        className="w-4 h-4 rounded-sm border border-white/10"
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                  <div>
                    <div className={`text-sm font-semibold ${isActive ? 'text-[#E8D5B0]' : 'text-[#F0EDE8]'}`}>
                      {style.label}
                    </div>
                    <div className="text-xs text-[#6B7280] mt-0.5">{style.desc}</div>
                  </div>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#E8D5B0]" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Clear style */}
          {currentStyle && (
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => setRoomStyle(room.id, '')}
                className="w-full text-xs text-[#6B7280] hover:text-[#F0EDE8] transition-colors font-mono"
              >
                Clear style
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-mono text-[#4B5563] uppercase tracking-wider">{label}</div>
      <div className="text-sm text-[#F0EDE8] font-semibold mt-0.5">{value}</div>
    </div>
  );
}
