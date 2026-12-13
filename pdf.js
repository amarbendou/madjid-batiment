// Mise en page des rapports PDF (A4) avec jsPDF + autoTable.
// Chaque rapport : bandeau "MADJID BATIMENT" sur toutes les pages, bloc d'identification du chantier,
// sections, tableaux, signature, puis annexe photographique.
'use strict';
const PDFR = (() => {
  const M = 15, W = 210, H = 297, CW = W - 2 * M;
  const TOP = 30, BOTTOM = H - 18;
  const DARK = [31, 42, 55], ORANGE = [226, 105, 26], GREY = [95, 107, 122], LIGHT = [242, 243, 245], INK = [27, 36, 48];

  // La police standard du PDF (WinAnsi) ne connaît pas les emojis ni certains symboles : on les retire.
  const MAP = { '‘': "'", '’': "'", '‚': "'", '“': '"', '”': '"', '„': '"', '–': '-', '—': '-', '…': '...', '•': '-', 'œ': 'oe', 'Œ': 'OE', '€': 'EUR', '→': '->', '⇒': '=>', '≤': '<=', '≥': '>=', ' ': ' ', ' ': ' ' };
  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/\r/g, '')
      .replace(/./gsu, ch => MAP[ch] != null ? MAP[ch] : ch.codePointAt(0) < 0x100 ? ch : '');
  }
  const fd = iso => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${y}`; };

  function newDoc() {
    const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    d.setFont('helvetica', 'normal');
    d._y = TOP + 2;
    return d;
  }
  function ensure(d, h) {
    if (d._y + h > BOTTOM) { d.addPage(); d._y = TOP + 2; }
  }
  const tableDefaults = () => ({
    theme: 'grid',
    margin: { left: M, right: M, top: TOP + 2, bottom: 22 },
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, textColor: INK, lineColor: [210, 214, 220], lineWidth: 0.2, valign: 'middle', overflow: 'linebreak' },
    headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 249, 250] },
  });

  function title(d, t, sub) {
    d.setFont('helvetica', 'bold'); d.setFontSize(19); d.setTextColor(...DARK);
    for (const line of d.splitTextToSize(clean(t), CW)) { d.text(line, M, d._y + 6); d._y += 8; }
    if (sub) { d.setFont('helvetica', 'normal'); d.setFontSize(11); d.setTextColor(...GREY); d.text(clean(sub), M, d._y + 3); d._y += 6; }
    d._y += 4;
  }
  function info(d, rows) {
    const body = rows.filter(r => r[1] != null && String(r[1]).trim() !== '').map(r => [clean(r[0]), clean(r[1])]);
    if (!body.length) return;
    d.autoTable(Object.assign(tableDefaults(), {
      startY: d._y, body,
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 46, fillColor: LIGHT } },
      alternateRowStyles: {},
    }));
    d._y = d.lastAutoTable.finalY + 7;
  }
  function section(d, t) {
    ensure(d, 22);
    d.setFillColor(...LIGHT); d.rect(M, d._y, CW, 8, 'F');
    d.setFillColor(...ORANGE); d.rect(M, d._y, 1.8, 8, 'F');
    d.setFont('helvetica', 'bold'); d.setFontSize(10.5); d.setTextColor(...DARK);
    d.text(clean(t).toUpperCase(), M + 5, d._y + 5.5);
    d._y += 12;
  }
  function para(d, text, o = {}) {
    text = clean(text).trim();
    if (!text) return;
    const size = o.size || 10, lh = size * 0.46;
    d.setFont('helvetica', o.bold ? 'bold' : 'normal'); d.setFontSize(size); d.setTextColor(...(o.color || INK));
    for (const line of d.splitTextToSize(text, CW - (o.indent || 0))) {
      ensure(d, lh + 1);
      d.text(line, M + (o.indent || 0), d._y + lh * 0.85);
      d._y += lh;
    }
    d._y += o.after == null ? 4 : o.after;
  }
  function table(d, head, body, extra = {}) {
    if (!body.length) return;
    ensure(d, 20);
    d.autoTable(Object.assign(tableDefaults(), { startY: d._y, head: [head.map(clean)], body: body.map(r => r.map(c => typeof c === 'string' ? clean(c) : c)) }, extra));
    d._y = d.lastAutoTable.finalY + 7;
  }
  function progress(d, pct) {
    ensure(d, 12);
    const w = CW * 0.7;
    d.setDrawColor(200, 205, 212); d.setFillColor(...LIGHT); d.roundedRect(M, d._y, w, 6, 1.5, 1.5, 'FD');
    if (pct > 0) { d.setFillColor(...ORANGE); d.roundedRect(M, d._y, Math.max(3, w * pct / 100), 6, 1.5, 1.5, 'F'); }
    d.setFont('helvetica', 'bold'); d.setFontSize(11); d.setTextColor(...DARK);
    d.text(`${pct} %`, M + w + 4, d._y + 4.8);
    d._y += 12;
  }
  function signature(d, s, dateIso) {
    ensure(d, 46);
    d._y += 4;
    const x = W - M - 80;
    d.setFont('helvetica', 'normal'); d.setFontSize(9.5); d.setTextColor(...GREY);
    d.text(`Fait le ${fd(dateIso)}`, x, d._y);
    d.setFont('helvetica', 'bold'); d.setTextColor(...INK);
    d.text(clean(s.nom || ''), x, d._y + 5);
    d.setFont('helvetica', 'normal'); d.setTextColor(...GREY);
    d.text(clean(s.fonction || 'Conducteur de travaux'), x, d._y + 10);
    if (s.signature) {
      try {
        const p = d.getImageProperties(s.signature);
        const k = Math.min(60 / p.width, 22 / p.height);
        d.addImage(s.signature, 'PNG', x, d._y + 13, p.width * k, p.height * k);
      } catch (e) { /* signature illisible : on l'ignore */ }
    }
    d._y += 40;
  }

  // Annexe photo : 1, 2, 4 ou 6 photos par page, légende sous chaque image.
  async function photos(d, list, perPage, loadData, heading) {
    if (!list.length) return;
    const L = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3] }[perPage] || [1, 2];
    const [cols, rows] = L, gap = 6, capH = 11, top = TOP + 12;
    const cellW = (CW - gap * (cols - 1)) / cols;
    const cellH = (BOTTOM - top - gap * (rows - 1)) / rows;
    for (let i = 0; i < list.length; i++) {
      const slot = i % (cols * rows);
      if (slot === 0) {
        d.addPage();
        d._y = TOP;
        d.setFillColor(...LIGHT); d.rect(M, d._y, CW, 8, 'F');
        d.setFillColor(...ORANGE); d.rect(M, d._y, 1.8, 8, 'F');
        d.setFont('helvetica', 'bold'); d.setFontSize(10.5); d.setTextColor(...DARK);
        d.text(clean(heading || 'Reportage photographique').toUpperCase(), M + 5, d._y + 5.5);
      }
      const ph = list[i];
      const c = slot % cols, r = Math.floor(slot / cols);
      const x = M + c * (cellW + gap), y = top + r * (cellH + gap);
      const data = await loadData(ph.id);
      if (!data) continue;
      const p = d.getImageProperties(data);
      const k = Math.min(cellW / p.width, (cellH - capH) / p.height);
      const w = p.width * k, h = p.height * k, ix = x + (cellW - w) / 2;
      d.addImage(data, 'JPEG', ix, y, w, h, 'ph' + ph.id, 'FAST');
      d.setDrawColor(190, 195, 202); d.setLineWidth(0.2); d.rect(ix, y, w, h);
      const num = ph.num || i + 1;
      d.setFont('helvetica', 'bold'); d.setFontSize(9); d.setTextColor(...INK);
      // Légende sur la largeur de la case (centrée sous les photos verticales)
      const narrow = w < cellW * 0.8, tx = narrow ? x + cellW / 2 : ix, al = { align: narrow ? 'center' : 'left' };
      const cap = d.splitTextToSize(clean(`Photo ${num}${ph.legende ? ' - ' + ph.legende : ''}`), cellW)[0];
      d.text(cap, tx, y + h + 4.2, al);
      d.setFont('helvetica', 'normal'); d.setFontSize(8); d.setTextColor(...GREY);
      const meta = [ph.date ? fd(ph.date) + ' ' + ph.date.slice(11, 16) : '', ph.lot, ph.zone].filter(Boolean).join('  ·  ');
      d.text(d.splitTextToSize(clean(meta), cellW)[0] || '', tx, y + h + 8.4, al);
    }
  }

  // Bandeau + pied de page sur toutes les pages, une fois le contenu terminé.
  function decorate(d, kind, chantierNom, s, logo) {
    const n = d.getNumberOfPages();
    // Logo de l'entreprise : encadré blanc (lisible sur le bandeau foncé), 40 x 14 mm maximum.
    let lg = null;
    if (logo) {
      try {
        const p = d.getImageProperties(logo);
        const k = Math.min(40 / p.width, 14 / p.height);
        lg = { w: p.width * k, h: p.height * k };
      } catch (e) { lg = null; }
    }
    for (let i = 1; i <= n; i++) {
      d.setPage(i);
      d.setFillColor(...DARK); d.rect(0, 0, W, 20, 'F');
      d.setFillColor(...ORANGE); d.rect(0, 20, W, 1.3, 'F');
      let tx = M + 14;
      if (lg) {
        d.setFillColor(255, 255, 255); d.roundedRect(M - 1.5, 2.5, lg.w + 3, 15, 1.5, 1.5, 'F');
        d.addImage(logo, 'PNG', M, 3 + (14 - lg.h) / 2, lg.w, lg.h, 'logo-entreprise', 'FAST');
        tx = M + lg.w + 5;
      } else {
        // pictogramme bâtiment
        d.setFillColor(...ORANGE); d.rect(M, 6, 6, 9, 'F'); d.rect(M + 6.8, 9, 4, 6, 'F');
        d.setFillColor(...DARK); d.rect(M + 1.4, 8, 1.4, 1.4, 'F'); d.rect(M + 3.4, 8, 1.4, 1.4, 'F'); d.rect(M + 1.4, 11, 1.4, 1.4, 'F'); d.rect(M + 3.4, 11, 1.4, 1.4, 'F');
      }
      d.setFont('helvetica', 'bold'); d.setFontSize(15); d.setTextColor(255, 255, 255);
      const soc = clean((s.societe || 'Madjid Batiment').toUpperCase());
      d.text(d.splitTextToSize(soc, W - M - 62 - tx)[0] || '', tx, 13.2);
      d.setFontSize(8); d.setFont('helvetica', 'bold');
      d.text(clean(kind.toUpperCase()), W - M, 10, { align: 'right' });
      d.setFont('helvetica', 'normal'); d.setTextColor(210, 215, 222);
      d.text(d.splitTextToSize(clean(chantierNom || ''), 90)[0] || '', W - M, 14.5, { align: 'right' });
      d.setDrawColor(210, 214, 220); d.setLineWidth(0.3); d.line(M, H - 14, W - M, H - 14);
      d.setFontSize(8); d.setTextColor(...GREY);
      const who = [s.societe || 'Madjid Batiment', s.nom, s.tel, s.email].filter(Boolean).join('  ·  ');
      d.text(clean(who), M, H - 9);
      d.text(`Page ${i} / ${n}`, W - M, H - 9, { align: 'right' });
    }
  }

  return { newDoc, ensure, title, info, section, para, table, progress, signature, photos, decorate, clean, fd, M, CW };
})();
