// ---------------------------------------------------------------------------
// Page Pulse – Premium PDF Report Generator
// ---------------------------------------------------------------------------
// Generates a single-page A4 report that mirrors the visual language of
// professional developer-tool reports (Vercel, Stripe, GitHub).
// ---------------------------------------------------------------------------

/* ── helpers ─────────────────────────────────────────────────────────────── */

function normalizeUrlForFilename(url) {
  if (!url) return 'page-pulse-report.pdf';
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    const slug = parsed.hostname.replace(/^www\./i, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '');
    return `page-pulse-${slug || 'report'}-report.pdf`;
  } catch {
    const slug = url.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return `page-pulse-${slug || 'report'}-report.pdf`;
  }
}

function fmtDate(d = new Date()) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeStyle: 'short' }).format(d);
}

function fmtReportId(d = new Date()) {
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `PP-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function tone(value, type) {
  if (type === 'status') {
    if (typeof value !== 'number') return 'neutral';
    if (value >= 200 && value < 300) return 'success';
    if (value >= 300 && value < 400) return 'warning';
    return 'danger';
  }
  if (type === 'responseTime') {
    if (typeof value !== 'number') return 'neutral';
    if (value < 300) return 'success';
    if (value <= 1000) return 'warning';
    return 'danger';
  }
  if (type === 'missingAlt') {
    if (typeof value !== 'number') return 'neutral';
    if (value === 0) return 'success';
    if (value <= 3) return 'warning';
    return 'danger';
  }
  return 'neutral';
}

/* ── colour palette ──────────────────────────────────────────────────────── */

const C = {
  black:      [15, 15, 15],
  heading:    [24, 24, 27],
  body:       [55, 55, 60],
  muted:      [115, 115, 125],
  faint:      [160, 160, 170],
  rule:       [225, 225, 230],
  bgLight:    [248, 248, 250],
  white:      [255, 255, 255],
  accent:     [79, 70, 229],     // Indigo-600
  accentLight:[238, 237, 254],
  success:    [22, 163, 74],
  warning:    [217, 119, 6],
  danger:     [220, 38, 38],
};

function toneColor(t) {
  if (t === 'success') return C.success;
  if (t === 'warning') return C.warning;
  if (t === 'danger') return C.danger;
  return C.muted;
}

/* ── drawing primitives ──────────────────────────────────────────────────── */

function hr(doc, x, y, w, color = C.rule) {
  doc.setDrawColor(...color);
  doc.setLineWidth(0.5);
  doc.line(x, y, x + w, y);
}

function roundRect(doc, x, y, w, h, r, { fill, stroke } = {}) {
  if (fill) doc.setFillColor(...fill);
  if (stroke) { doc.setDrawColor(...stroke); doc.setLineWidth(0.5); }
  doc.roundedRect(x, y, w, h, r, r, fill && stroke ? 'FD' : fill ? 'F' : 'S');
}

function dot(doc, x, y, radius, color) {
  doc.setFillColor(...color);
  doc.circle(x, y, radius, 'F');
}

/* ── main export ─────────────────────────────────────────────────────────── */

export async function downloadReport({ analyzedUrl, metrics }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();   // 595.28
  const ph = doc.internal.pageSize.getHeight();   // 841.89

  const ml = 48;              // left margin
  const mr = 48;              // right margin
  const cw = pw - ml - mr;   // content width
  const now = new Date();

  // ── ACCENT STRIPE (top edge) ────────────────────────────────────────────
  doc.setFillColor(...C.accent);
  doc.rect(0, 0, pw, 4, 'F');

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 1 — HEADER
  // ══════════════════════════════════════════════════════════════════════════
  let y = 36;

  // Brand wordmark
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...C.accent);
  doc.text('PAGE PULSE', ml, y);

  // Version badge
  const badgeText = 'v1.0';
  const badgeX = ml + doc.getTextWidth('PAGE PULSE') + 6;
  doc.setFontSize(7);
  const badgeW = doc.getTextWidth(badgeText) + 8;
  roundRect(doc, badgeX, y - 8, badgeW, 11, 3, { fill: C.accentLight });
  doc.setTextColor(...C.accent);
  doc.text(badgeText, badgeX + 4, y - 0.5);

  // Right-aligned date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  const dateStr = fmtDate(now);
  doc.text(dateStr, pw - mr, y, { align: 'right' });

  y += 16;

  // Report title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...C.heading);
  doc.text('Website Analysis Report', ml, y);
  y += 16;

  // Analyzed URL
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.muted);
  const urlDisplay = analyzedUrl || '—';
  const urlLines = doc.splitTextToSize(urlDisplay, cw);
  doc.text(urlLines, ml, y);
  y += urlLines.length * 12 + 8;

  hr(doc, ml, y, cw);
  y += 20;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 2 — SUMMARY METRIC CARDS (three in a row)
  // ══════════════════════════════════════════════════════════════════════════
  const cardGap = 14;
  const cardW = (cw - cardGap * 2) / 3;
  const cardH = 62;

  const summaryCards = [
    { label: 'HTTP Status', value: String(metrics.status ?? '—'), tone: tone(metrics.status, 'status') },
    { label: 'Response Time', value: `${metrics.responseTime ?? '—'} ms`, tone: tone(metrics.responseTime, 'responseTime') },
    { label: 'Images Missing Alt', value: String(metrics.missingAltImages ?? '—'), tone: tone(metrics.missingAltImages, 'missingAlt') },
  ];

  summaryCards.forEach((card, i) => {
    const cx = ml + i * (cardW + cardGap);
    roundRect(doc, cx, y, cardW, cardH, 6, { fill: C.bgLight, stroke: C.rule });

    // Status dot
    const dotC = toneColor(card.tone);
    dot(doc, cx + 14, y + 16, 3.5, dotC);

    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.muted);
    doc.text(card.label, cx + 23, y + 18.5);

    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...C.heading);
    doc.text(card.value, cx + 14, y + 44);
  });

  y += cardH + 24;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 3 — WEBSITE INFORMATION
  // ══════════════════════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.heading);
  doc.text('Website Information', ml, y);
  y += 4;
  hr(doc, ml, y, cw, C.rule);
  y += 16;

  // Page Title
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  doc.text('Page Title', ml, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.body);
  const titleLines = doc.splitTextToSize(metrics.title || '—', cw);
  doc.text(titleLines, ml, y);
  y += titleLines.length * 13 + 6;

  // Meta Description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  doc.text('Meta Description', ml, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.body);
  const metaText = metrics.metaDescription || '—';
  const metaLines = doc.splitTextToSize(metaText, cw);
  doc.text(metaLines, ml, y);
  y += metaLines.length * 13 + 14;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 4 — CONTENT METRICS (two-column)
  // ══════════════════════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.heading);
  doc.text('Content Metrics', ml, y);
  y += 4;
  hr(doc, ml, y, cw, C.rule);
  y += 16;

  const colW = (cw - cardGap) / 2;
  const cmCardH = 52;

  // H1 Count card
  roundRect(doc, ml, y, colW, cmCardH, 6, { fill: C.bgLight, stroke: C.rule });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  doc.text('H1 Count', ml + 14, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...C.heading);
  doc.text(String(metrics.h1Count ?? '—'), ml + 14, y + 38);

  // Word Count card
  const col2X = ml + colW + cardGap;
  roundRect(doc, col2X, y, colW, cmCardH, 6, { fill: C.bgLight, stroke: C.rule });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  doc.text('Approximate Word Count', col2X + 14, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...C.heading);
  doc.text(String(metrics.wordCount ?? '—'), col2X + 14, y + 38);

  y += cmCardH + 24;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 5 — ANALYSIS DETAILS
  // ══════════════════════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.heading);
  doc.text('Analysis Details', ml, y);
  y += 4;
  hr(doc, ml, y, cw, C.rule);
  y += 14;

  const detailRows = [
    ['HTTP Status',          String(metrics.status ?? '—')],
    ['Response Time',        `${metrics.responseTime ?? '—'} ms`],
    ['Page Title',           metrics.title || '—'],
    ['Meta Description',     metrics.metaDescription || '—'],
    ['H1 Count',             String(metrics.h1Count ?? '—')],
    ['Images Missing Alt',   String(metrics.missingAltImages ?? '—')],
    ['Approx. Word Count',   String(metrics.wordCount ?? '—')],
  ];

  const labelColW = 130;
  const detailRowH = 18;

  detailRows.forEach(([label, value], idx) => {
    // Alternating row background for readability
    if (idx % 2 === 0) {
      doc.setFillColor(...C.bgLight);
      doc.rect(ml, y - 4, cw, detailRowH, 'F');
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.muted);
    doc.text(label, ml + 10, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...C.body);

    // Truncate long values to fit in the available width
    const maxValW = cw - labelColW - 20;
    const valLines = doc.splitTextToSize(value, maxValW);
    doc.text(valLines[0], ml + labelColW, y + 8);

    y += detailRowH;
  });

  y += 16;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 6 — ANALYSIS METADATA
  // ══════════════════════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.heading);
  doc.text('Analysis Metadata', ml, y);
  y += 4;
  hr(doc, ml, y, cw, C.rule);
  y += 14;

  const metadataBoxH = 78;
  roundRect(doc, ml, y, cw, metadataBoxH, 6, { fill: C.bgLight, stroke: C.rule });

  const metaItems = [
    ['Report ID',       fmtReportId(now)],
    ['Generated On',    fmtDate(now)],
    ['Application',     'Page Pulse v1.0'],
    ['Report Format',   'PDF'],
    ['Analysis Type',   'Website Analysis'],
  ];

  // Layout: two columns within the metadata box
  const mPad = 14;
  const mRowH = 14;
  const mColW = (cw - mPad * 2) / 2;
  const mLabelW = 90;

  metaItems.forEach(([label, value], idx) => {
    const col = idx < 3 ? 0 : 1;
    const row = idx < 3 ? idx : idx - 3;
    const mx = ml + mPad + col * mColW;
    const my = y + mPad + row * mRowH;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...C.muted);
    doc.text(label, mx, my + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.body);
    doc.text(value, mx + mLabelW, my + 6);
  });

  y += metadataBoxH + 20;

  // ══════════════════════════════════════════════════════════════════════════
  // SECTION 7 — FOOTER
  // ══════════════════════════════════════════════════════════════════════════
  const footerY = ph - 40;
  hr(doc, ml, footerY, cw, C.rule);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...C.muted);
  doc.text('Generated by Page Pulse', ml, footerY + 14);

  doc.setTextColor(...C.faint);
  doc.text('Built for Digital Heroes Training Task', pw - mr, footerY + 14, { align: 'right' });

  // Accent stripe at bottom too
  doc.setFillColor(...C.accent);
  doc.rect(0, ph - 4, pw, 4, 'F');

  // ── DOWNLOAD ────────────────────────────────────────────────────────────
  const pdfBlob = doc.output('blob');
  const downloadUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = normalizeUrlForFilename(analyzedUrl);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(downloadUrl);
  }, 1000);
}
