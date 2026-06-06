import { auth, mindstudio } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';
import type { Zone, CostEstimate, ZoningNotes } from './common/types';

/**
 * Exports a project as a styled PDF report. Uses mindstudio.generateAsset
 * with an HTML template that renders the same data as the project view.
 */
export async function exportProjectPdf(input: { projectId: string }) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project || project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }
  if (!project.currentPlanId) {
    throw new Error('No plan to export. Generate a plan first.');
  }

  const plan = await PlanGenerations.get(project.currentPlanId);
  if (!plan || plan.status !== 'complete') {
    throw new Error('Plan is not ready to export.');
  }

  const sitePlan = plan.sitePlan ? (JSON.parse(plan.sitePlan) as Zone[]) : [];
  const cost = plan.costEstimate ? (JSON.parse(plan.costEstimate) as CostEstimate) : null;
  const zoning = plan.zoningNotes ? (JSON.parse(plan.zoningNotes) as ZoningNotes) : null;

  if (!cost || !zoning) {
    throw new Error('Plan data is incomplete.');
  }

  const html = renderPdfHtml({
    projectName: project.name,
    city: project.city,
    state: project.state,
    lotWidthFt: project.lotWidthFt,
    lotDepthFt: project.lotDepthFt,
    projectType: project.projectType,
    description: project.description,
    sitePlan,
    cost,
    zoning,
  });

  try {
    const { url } = await mindstudio.generateAsset({
      source: html,
      sourceType: 'html',
      outputFormat: 'pdf',
      pageSize: 'letter',
      testData: {},
    });

    return { url };
  } catch (err) {
    console.error('PDF generation failed:', err);
    throw new Error('PDF export failed. Try again in a moment.');
  }
}

// ─── HTML template ───────────────────────────────────────────────────────────

function renderPdfHtml(data: {
  projectName: string;
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: string;
  description: string;
  sitePlan: Zone[];
  cost: CostEstimate;
  zoning: ZoningNotes;
}): string {
  const lotSqft = data.lotWidthFt * data.lotDepthFt;
  const generated = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const fmtMoney = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

  return `<!doctype html>
<html><head>
<meta charset="utf-8"/>
<title>${escapeHtml(data.projectName)} — PlanForge</title>
<style>
  @page { size: letter; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0E1726; }
  .page { width: 8.5in; height: 11in; page-break-after: always; position: relative; padding: 0.75in; overflow: hidden; }
  .page:last-child { page-break-after: auto; }

  .mono { font-family: 'IBM Plex Mono', 'Courier New', monospace; font-variant-numeric: tabular-nums; }
  .heading { font-weight: 600; letter-spacing: -0.02em; }
  .display { font-weight: 600; letter-spacing: -0.03em; line-height: 1.0; }
  .label-mono { font-family: 'IBM Plex Mono', monospace; font-size: 9pt; text-transform: uppercase; letter-spacing: 0.08em; }

  /* Cover page */
  .cover { background: #0E1726; color: #F7F4ED; padding: 0.75in; display: flex; flex-direction: column; height: 11in; }
  .cover-mark { font-family: 'IBM Plex Mono', monospace; font-size: 11pt; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.7; }
  .cover-name { font-size: 56pt; font-weight: 600; letter-spacing: -0.03em; line-height: 0.95; margin-top: auto; margin-bottom: 0.3in; }
  .cover-meta { font-family: 'IBM Plex Mono', monospace; font-size: 11pt; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.85; }
  .cover-date { font-family: 'IBM Plex Mono', monospace; font-size: 9pt; opacity: 0.5; margin-top: auto; padding-top: 0.4in; }
  .cover-accent { width: 60pt; height: 4pt; background: #E8B339; margin-bottom: 0.3in; }

  /* Site plan page */
  .plan-page { background: #F7F4ED; }
  .section-title { font-size: 22pt; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 0.15in; }
  .section-mono { font-family: 'IBM Plex Mono', monospace; font-size: 9pt; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(14,23,38,0.55); margin-bottom: 0.05in; }

  .canvas { background: #F7F4ED; border: 1.5px solid #0E1726; border-radius: 6pt; padding: 0.2in; height: 6.5in; display: flex; align-items: center; justify-content: center; }
  .canvas svg { width: 100%; height: 100%; }

  .titleblock { position: absolute; bottom: 0.55in; right: 0.55in; border: 1px solid #0E1726; padding: 8pt 12pt; background: #F7F4ED; min-width: 2.5in; }
  .titleblock .row { display: flex; justify-content: space-between; font-family: 'IBM Plex Mono', monospace; font-size: 8pt; padding: 2pt 0; }
  .titleblock .row.head { font-weight: 600; border-bottom: 1px solid #0E1726; padding-bottom: 4pt; margin-bottom: 4pt; }

  /* Cost page */
  .cost-table { width: 100%; border-collapse: collapse; margin-top: 0.2in; }
  .cost-table th { text-align: left; font-family: 'IBM Plex Mono', monospace; font-size: 9pt; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(14,23,38,0.55); border-bottom: 1px solid #0E1726; padding: 8pt 6pt 6pt; }
  .cost-table th:nth-child(2), .cost-table th:nth-child(3) { text-align: right; }
  .cost-table td { padding: 10pt 6pt; vertical-align: top; border-bottom: 1px solid rgba(14,23,38,0.08); }
  .cost-table td.cat { font-weight: 500; font-size: 11pt; width: 25%; }
  .cost-table td.notes { font-size: 9pt; color: rgba(14,23,38,0.65); width: 45%; }
  .cost-table td.amount { text-align: right; font-family: 'IBM Plex Mono', monospace; font-size: 10pt; width: 15%; }
  .total-row { background: #ECE7DB; }
  .total-row td { padding: 14pt 6pt; font-weight: 600; }
  .total-grand { font-size: 18pt; color: #E8B339; font-family: 'IBM Plex Mono', monospace; }

  .basis { background: #ECE7DB; padding: 12pt 16pt; border-radius: 6pt; margin-top: 0.25in; }
  .basis .l { font-family: 'IBM Plex Mono', monospace; font-size: 9pt; letter-spacing: 0.06em; text-transform: uppercase; color: rgba(14,23,38,0.55); }
  .basis .v { font-size: 11pt; margin-top: 4pt; }

  /* Zoning page */
  .zone-code { font-family: 'IBM Plex Mono', monospace; font-size: 36pt; font-weight: 600; color: #E8B339; letter-spacing: 0.04em; margin-top: 0.1in; }
  .zone-desc { font-size: 12pt; color: rgba(14,23,38,0.7); margin-bottom: 0.3in; }
  .z-section { margin-top: 0.25in; }
  .z-section h3 { font-family: 'IBM Plex Mono', monospace; font-size: 9pt; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(14,23,38,0.55); margin-bottom: 8pt; padding-bottom: 4pt; border-bottom: 1px solid rgba(14,23,38,0.15); }
  .setbacks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16pt; }
  .setbacks .item { background: #ECE7DB; padding: 12pt; border-radius: 4pt; }
  .setbacks .l { font-family: 'IBM Plex Mono', monospace; font-size: 8pt; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(14,23,38,0.55); }
  .setbacks .v { font-family: 'IBM Plex Mono', monospace; font-size: 18pt; font-weight: 500; margin-top: 4pt; }
  .perm-list { padding-left: 18pt; }
  .perm-list li { font-size: 10pt; padding: 3pt 0; line-height: 1.5; }

  /* Footer on every page */
  .footer { position: absolute; bottom: 0.4in; left: 0.75in; right: 0.75in; display: flex; justify-content: space-between; font-family: 'IBM Plex Mono', monospace; font-size: 8pt; letter-spacing: 0.06em; text-transform: uppercase; color: rgba(14,23,38,0.4); border-top: 1px solid rgba(14,23,38,0.1); padding-top: 8pt; }
  .footer.dark { color: rgba(247,244,237,0.4); border-color: rgba(247,244,237,0.1); }

  .disclaimer { font-size: 8pt; color: rgba(14,23,38,0.5); margin-top: 0.3in; line-height: 1.5; font-style: italic; }
</style>
</head>
<body>

<!-- Page 1: Cover -->
<div class="page cover">
  <div class="cover-mark">PLANFORGE — SITE PLAN REPORT</div>
  <div class="cover-accent"></div>
  <div class="cover-name display">${escapeHtml(data.projectName)}</div>
  <div class="cover-meta">${escapeHtml(data.city)}, ${escapeHtml(data.state)} · ${data.lotWidthFt.toLocaleString()}' × ${data.lotDepthFt.toLocaleString()}' · ${escapeHtml(data.projectType.toUpperCase())}</div>
  <div class="cover-date">Generated ${generated}</div>
  <div class="footer dark"><span>PLANFORGE</span><span>PAGE 1 / 4</span></div>
</div>

<!-- Page 2: Site Plan -->
<div class="page plan-page">
  <div class="section-mono">SITE PLAN</div>
  <div class="section-title heading">${escapeHtml(data.projectName)}</div>
  <div class="canvas">${renderSitePlanSvg(data.sitePlan, data.lotWidthFt, data.lotDepthFt)}</div>
  <div class="titleblock">
    <div class="row head"><span>PROJECT</span><span>${escapeHtml(data.city)}, ${escapeHtml(data.state)}</span></div>
    <div class="row"><span>LOT</span><span>${data.lotWidthFt}' × ${data.lotDepthFt}'</span></div>
    <div class="row"><span>AREA</span><span>${lotSqft.toLocaleString()} SF</span></div>
    <div class="row"><span>TYPE</span><span>${escapeHtml(data.projectType.toUpperCase())}</span></div>
    <div class="row"><span>ZONE</span><span>${escapeHtml(data.zoning.zoneCode)}</span></div>
  </div>
  <div class="footer"><span>PLANFORGE · ${escapeHtml(data.projectName).toUpperCase()}</span><span>PAGE 2 / 4</span></div>
</div>

<!-- Page 3: Cost Estimate -->
<div class="page">
  <div class="section-mono">CONSTRUCTION COST ESTIMATE</div>
  <div class="section-title heading">Preliminary Budget</div>
  <table class="cost-table">
    <thead>
      <tr><th>Category</th><th>Notes</th><th>Low</th><th>High</th></tr>
    </thead>
    <tbody>
      ${data.cost.categories.map(c => `
        <tr>
          <td class="cat">${escapeHtml(c.category)}</td>
          <td class="notes">${escapeHtml(c.notes)}</td>
          <td class="amount">${fmtMoney(c.lowEstimate)}</td>
          <td class="amount">${fmtMoney(c.highEstimate)}</td>
        </tr>`).join('')}
      <tr class="total-row">
        <td class="cat">Estimated Total</td>
        <td class="notes">Range based on regional cost adjustments and program scope.</td>
        <td class="amount total-grand">${fmtMoney(data.cost.grandTotalLow)}</td>
        <td class="amount total-grand">${fmtMoney(data.cost.grandTotalHigh)}</td>
      </tr>
    </tbody>
  </table>
  <div class="basis">
    <div class="l">METHODOLOGY</div>
    <div class="v">${escapeHtml(data.cost.basedOn)}</div>
  </div>
  <div class="disclaimer">Estimates are for planning purposes only. Verify with your local jurisdiction and a licensed professional before committing to any project.</div>
  <div class="footer"><span>PLANFORGE · ${escapeHtml(data.projectName).toUpperCase()}</span><span>PAGE 3 / 4</span></div>
</div>

<!-- Page 4: Zoning Notes -->
<div class="page">
  <div class="section-mono">ZONING & COMPLIANCE</div>
  <div class="zone-code">${escapeHtml(data.zoning.zoneCode)}</div>
  <div class="zone-desc">${escapeHtml(data.zoning.zoneDescription)}</div>

  <div class="z-section">
    <h3>Setback Requirements</h3>
    <div class="setbacks">
      <div class="item"><div class="l">Front</div><div class="v">${data.zoning.setbacks.front}'</div></div>
      <div class="item"><div class="l">Rear</div><div class="v">${data.zoning.setbacks.rear}'</div></div>
      <div class="item"><div class="l">Left</div><div class="v">${data.zoning.setbacks.left}'</div></div>
      <div class="item"><div class="l">Right</div><div class="v">${data.zoning.setbacks.right}'</div></div>
    </div>
  </div>

  <div class="z-section">
    <h3>Building Envelope</h3>
    <div class="setbacks">
      <div class="item"><div class="l">Max Height</div><div class="v">${data.zoning.maxHeightFt}'</div></div>
      <div class="item"><div class="l">Max Coverage</div><div class="v">${data.zoning.maxLotCoveragePct}%</div></div>
    </div>
  </div>

  <div class="z-section">
    <h3>Parking Minimum</h3>
    <p style="font-size: 11pt; line-height: 1.5;">${escapeHtml(data.zoning.parkingMinimum)}</p>
  </div>

  <div class="z-section">
    <h3>Permitting Notes</h3>
    <ul class="perm-list">
      ${data.zoning.permittingNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}
    </ul>
  </div>

  ${data.zoning.complianceWarnings.length > 0 ? `
  <div class="z-section">
    <h3 style="color: #E8553A;">Compliance Warnings</h3>
    <ul class="perm-list">
      ${data.zoning.complianceWarnings.map(w => `<li style="color: #E8553A;">${escapeHtml(w)}</li>`).join('')}
    </ul>
  </div>` : ''}

  <div class="disclaimer">Estimates and zoning notes are for planning purposes only. Verify with your local jurisdiction and a licensed professional before committing to any project.</div>
  <div class="footer"><span>PLANFORGE · ${escapeHtml(data.projectName).toUpperCase()}</span><span>PAGE 4 / 4</span></div>
</div>

</body></html>`;
}

function renderSitePlanSvg(zones: Zone[], lotW: number, lotH: number): string {
  // Render with Y-axis flipped (SVG Y-down vs spec coordinates Y-up).
  // viewBox: padding around the lot for labels and dimensions
  const padding = lotW * 0.12;
  const vbW = lotW + padding * 2;
  const vbH = lotH + padding * 2;

  const colors: Record<string, { fill: string; stroke: string; strokeOpacity?: number }> = {
    building: { fill: '#C8CCD1', stroke: '#0E1726' },
    parking: { fill: '#E8B339', stroke: '#0E1726', strokeOpacity: 0 },
    green: { fill: '#A9C19A', stroke: '#0E1726', strokeOpacity: 0 },
    walkway: { fill: '#DEE3E8', stroke: '#2A3447' },
    setback: { fill: 'transparent', stroke: '#2A3447' },
  };

  const polygonPath = (poly: { x: number; y: number }[]) =>
    poly.map((p, i) => {
      // Flip Y so 0,0 is bottom-left
      const sx = p.x + padding;
      const sy = (lotH - p.y) + padding;
      return `${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
    }).join(' ') + ' Z';

  const centroid = (poly: { x: number; y: number }[]) => {
    let cx = 0, cy = 0;
    for (const p of poly) { cx += p.x; cy += p.y; }
    return { cx: cx / poly.length + padding, cy: (lotH - cy / poly.length) + padding };
  };

  const fontSize = lotW * 0.018;

  const zonesSorted = [...zones].sort((a, b) => {
    const order = ['setback', 'green', 'walkway', 'parking', 'building'];
    return order.indexOf(a.type) - order.indexOf(b.type);
  });

  return `<svg viewBox="0 0 ${vbW} ${vbH}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <!-- Lot boundary -->
    <rect x="${padding}" y="${padding}" width="${lotW}" height="${lotH}" fill="#F7F4ED" stroke="#0E1726" stroke-width="${lotW * 0.003}" vector-effect="non-scaling-stroke"/>
    ${zonesSorted.map(z => {
      const c = colors[z.type] || colors.building;
      const dasharray = z.type === 'setback' ? `${lotW * 0.012} ${lotW * 0.008}` : 'none';
      const fillOpacity = z.type === 'parking' || z.type === 'green' ? '0.7' : '1';
      return `<path d="${polygonPath(z.polygon)}" fill="${c.fill}" fill-opacity="${fillOpacity}" stroke="${c.stroke}" stroke-width="${lotW * 0.0025}" stroke-opacity="${c.strokeOpacity ?? 0.8}" stroke-dasharray="${dasharray}" vector-effect="non-scaling-stroke"/>`;
    }).join('\n')}
    <!-- Zone labels -->
    ${zonesSorted.filter(z => z.type !== 'setback').map(z => {
      const { cx, cy } = centroid(z.polygon);
      return `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-family="IBM Plex Mono, monospace" font-size="${fontSize.toFixed(1)}" fill="#0E1726" fill-opacity="0.75" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.08em" style="text-transform: uppercase;">${escapeHtml(z.type.toUpperCase())}</text>`;
    }).join('\n')}
  </svg>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
