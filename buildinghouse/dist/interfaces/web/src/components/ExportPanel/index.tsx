import { useState } from 'react';
import { Download, Share2, Check, Copy } from 'lucide-react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import useHouseStore from '../../store/houseStore';
import { estimateCost, formatCurrency } from '../../utils/costEstimate';

export function ExportPanel() {
  const { houseData } = useHouseStore();
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!houseData) return null;

  async function handleExportPDF() {
    if (!houseData || exporting) return;
    setExporting(true);
    try {
      const canvasEl = document.querySelector('.floor-plan-stage canvas') as HTMLCanvasElement;
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const { house } = houseData;
      const estimate = estimateCost(houseData);

      // Title page
      pdf.setFillColor(15, 17, 23);
      pdf.rect(0, 0, 297, 210, 'F');
      pdf.setTextColor(232, 213, 176);
      pdf.setFontSize(28);
      pdf.setFont('helvetica', 'bold');
      pdf.text('HomeForge', 20, 30);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(240, 237, 232);
      pdf.text(house.description, 20, 45);

      pdf.setFontSize(10);
      pdf.setTextColor(107, 114, 128);
      pdf.text(`Style: ${house.style}  ·  ${house.totalSqFt.toLocaleString()} sqft  ·  ${house.stories} stor${house.stories === 1 ? 'y' : 'ies'}`, 20, 58);
      pdf.text(`Estimated cost: ${formatCurrency(estimate.low)} – ${formatCurrency(estimate.high)}`, 20, 66);

      // Rooms table
      pdf.setFontSize(9);
      pdf.setTextColor(232, 213, 176);
      pdf.text('ROOMS', 20, 82);
      let yPos = 90;
      house.rooms.forEach((room) => {
        pdf.setTextColor(240, 237, 232);
        pdf.text(`${room.name}`, 20, yPos);
        pdf.setTextColor(107, 114, 128);
        pdf.text(`${room.width}′ × ${room.height}′ = ${room.width * room.height} sqft`, 90, yPos);
        if (room.features.length > 0) pdf.text(room.features.slice(0, 3).join(', '), 160, yPos);
        yPos += 8;
        if (yPos > 195) { pdf.addPage(); yPos = 20; }
      });

      // Floor plan snapshot
      if (canvasEl) {
        try {
          const imgData = canvasEl.toDataURL('image/png');
          pdf.addPage();
          pdf.setFillColor(15, 17, 23);
          pdf.rect(0, 0, 297, 210, 'F');
          pdf.addImage(imgData, 'PNG', 10, 10, 277, 190);
        } catch {}
      }

      pdf.save(`homeforge-${house.style}-${Date.now()}.pdf`);
    } catch (e) {
      console.error('Export failed', e);
    } finally {
      setExporting(false);
    }
  }

  async function handleCopyLink() {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <button
        onClick={handleExportPDF}
        disabled={exporting}
        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-sm text-[#F0EDE8] hover:border-[#E8D5B0]/30 hover:bg-[#E8D5B0]/5 transition-all disabled:opacity-40"
      >
        <Download size={14} />
        {exporting ? 'Exporting...' : 'Export PDF'}
      </button>
      <button
        onClick={handleCopyLink}
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-sm text-[#F0EDE8] hover:border-[#E8D5B0]/30 hover:bg-[#E8D5B0]/5 transition-all"
      >
        {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
        {copied ? 'Copied!' : 'Share'}
      </button>
    </motion.div>
  );
}
