import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';
import useHouseStore from '../../store/houseStore';
import { estimateCost, formatCurrency } from '../../utils/costEstimate';

export function CostPanel() {
  const { houseData } = useHouseStore();
  if (!houseData) return null;

  const estimate = estimateCost(houseData);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Total range */}
      <div className="p-4 bg-[#E8D5B0]/8 border border-[#E8D5B0]/20 rounded-xl">
        <div className="flex items-center gap-2 text-[#E8D5B0] mb-1">
          <DollarSign size={14} />
          <span className="text-xs font-mono font-semibold uppercase tracking-widest">Estimated Cost</span>
        </div>
        <div className="text-2xl font-display font-semibold text-[#E8D5B0] mt-1">
          {formatCurrency(estimate.low)} — {formatCurrency(estimate.high)}
        </div>
        <div className="text-xs text-[#6B7280] font-mono mt-1">
          {estimate.sqft.toLocaleString()} sqft · {houseData.house.style} build
        </div>
      </div>

      {/* Breakdown */}
      <div className="space-y-2">
        <div className="text-xs font-mono text-[#4B5563] uppercase tracking-widest">Breakdown</div>
        {estimate.breakdown.map((line, i) => (
          <motion.div
            key={line.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between"
          >
            <div className="text-xs text-[#9CA3AF]">{line.label}</div>
            <div className="text-xs font-mono text-[#F0EDE8] whitespace-nowrap ml-2">
              {formatCurrency(line.low)}–{formatCurrency(line.high)}
            </div>
          </motion.div>
        ))}
      </div>

      <p className="text-xs text-[#4B5563] leading-relaxed">
        Estimates based on $150–320/sqft national range. Actual costs vary by location, materials, and contractor.
      </p>
    </motion.div>
  );
}
