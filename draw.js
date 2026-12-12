// Annotation des photos (stylo, flèche, cercle, rectangle, texte) et pavé de signature.
'use strict';
const Draw = (() => {
  const COLORS = ['#ff2d2d', '#ffd400', '#1e90ff', '#22c55e', '#ffffff', '#111111'];
  const TOOLS = [
    ['pen', 'Stylo', '<path d="m15 5 4 4L8 20H4v-4z"/>'],
    ['arrow', 'Flèche', '<path d="M5 19 19 5M10 5h9v9"/>'],
    ['circle', 'Cercle', '<ellipse cx="12" cy="12" rx="9" ry="7"/>'],
    ['rect', 'Cadre', '<rect x="4" y="6" width="16" height="12" rx="1"/>'],
    ['text', 'Texte', '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'],
  ];
  const svg = p => `<svg viewBox="0 0 24 24">${p}</svg>`;

  function loadImg(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  function arrowHead(ctx, a, b, size) {
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - size * Math.cos(ang - 0.45), b.y - size * Math.sin(ang - 0.45));
    ctx.lineTo(b.x - size * Math.cos(ang + 0.45), b.y - size * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
  }

  function paint(ctx, s) {
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = s.color;
    ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = s.w * 0.8;
    const [a, b] = [s.pts[0], s.pts[s.pts.length - 1]];
    if (s.type === 'pen') {
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      for (const p of s.pts) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else if (s.type === 'arrow') {
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      arrowHead(ctx, a, b, s.w * 4.5);
    } else if (s.type === 'circle') {
      ctx.beginPath();
      ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2 || 1, Math.abs(b.y - a.y) / 2 || 1, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.type === 'rect') {
      ctx.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    } else if (s.type === 'text') {
      const fs = s.w * 7;
      ctx.font = `bold ${fs}px sans-serif`;
      ctx.textBaseline = 'top';
      ctx.shadowBlur = 0;
      ctx.lineWidth = fs / 6;
      ctx.strokeStyle = s.color === '#111111' ? '#ffffff' : '#000000';
      ctx.strokeText(s.text, a.x, a.y);
      ctx.fillText(s.text, a.x, a.y);
    }
    ctx.restore();
  }

  // Ouvre l'éditeur plein écran ; résout avec la nouvelle image (dataURL JPEG) ou null si annulé.
  async function annotate(dataUrl) {
    const img = await loadImg(dataUrl);
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.id = 'annot';
      el.innerHTML = `
        <div class="bar">
          <button class="ab" data-a="cancel">Annuler</button>
          <span class="spacer"></span>
          <button class="ab" data-a="undo">${svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>')}</button>
          <button class="ab ok" data-a="ok">${svg('<path d="m5 12 5 5 9-10"/>')} Valider</button>
        </div>
        <div class="stage"><canvas></canvas></div>
        <div class="bar bottom">
          ${TOOLS.map(([k, l, p]) => `<button class="ab${k === 'arrow' ? ' on' : ''}" data-tool="${k}" title="${l}">${svg(p)}</button>`).join('')}
          <span style="width:8px"></span>
          ${COLORS.map((c, i) => `<button class="sw${i === 0 ? ' on' : ''}" data-color="${c}" style="background:${c}" aria-label="Couleur"></button>`).join('')}
        </div>`;
      document.body.appendChild(el);
      const cv = el.querySelector('canvas');
      const stage = el.querySelector('.stage');
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const ctx = cv.getContext('2d');
      const W = Math.max(cv.width, cv.height);
      const lw = Math.max(4, Math.round(W / 220));
      const shapes = [];
      let tool = 'arrow', color = COLORS[0], cur = null;

      function fit() {
        const r = stage.getBoundingClientRect();
        const k = Math.min(r.width / cv.width, r.height / cv.height);
        cv.style.width = cv.width * k + 'px';
        cv.style.height = cv.height * k + 'px';
      }
      function redraw() {
        ctx.drawImage(img, 0, 0);
        for (const s of shapes) paint(ctx, s);
        if (cur) paint(ctx, cur);
      }
      function pos(e) {
        const r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
      }
      function close(result) {
        window.removeEventListener('resize', fit);
        Draw.onBack = null;
        el.remove();
        resolve(result);
      }
      Draw.onBack = () => close(null);

      cv.addEventListener('pointerdown', e => {
        e.preventDefault();
        const p = pos(e);
        if (tool === 'text') {
          const t = prompt('Texte à ajouter sur la photo :');
          if (t && t.trim()) { shapes.push({ type: 'text', color, w: lw, pts: [p], text: t.trim() }); redraw(); }
          return;
        }
        cv.setPointerCapture(e.pointerId);
        cur = { type: tool, color, w: lw, pts: [p] };
      });
      cv.addEventListener('pointermove', e => {
        if (!cur) return;
        const p = pos(e);
        if (cur.type === 'pen') cur.pts.push(p); else cur.pts[1] = p;
        redraw();
      });
      const end = () => {
        if (!cur) return;
        if (cur.pts.length > 1) shapes.push(cur);
        cur = null; redraw();
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);

      el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.tool) {
          tool = b.dataset.tool;
          el.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x === b));
        } else if (b.dataset.color) {
          color = b.dataset.color;
          el.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('on', x === b));
        } else if (b.dataset.a === 'undo') { shapes.pop(); redraw(); }
        else if (b.dataset.a === 'cancel') {
          if (!shapes.length || confirm('Abandonner les annotations ?')) close(null);
        } else if (b.dataset.a === 'ok') {
          close(shapes.length ? cv.toDataURL('image/jpeg', 0.82) : null);
        }
      });
      window.addEventListener('resize', fit);
      redraw();
      requestAnimationFrame(fit);
    });
  }

  // Pavé de signature (dans une feuille modale) ; résout avec un PNG transparent ou null.
  function signature(host) {
    return new Promise(resolve => {
      host.innerHTML = `
        <div class="sheet-title">Ma signature</div>
        <p class="muted small" style="margin:-6px 2px 10px">Signez avec le doigt dans le cadre. Elle sera ajoutée en bas de vos rapports.</p>
        <canvas style="width:100%;height:200px;background:#fff;border-radius:12px;border:1px solid var(--line);touch-action:none"></canvas>
        <div class="btns mt"><button class="btn" data-a="clear">Effacer</button><button class="btn primary" data-a="ok">Enregistrer</button></div>`;
      const cv = host.querySelector('canvas');
      const r = cv.getBoundingClientRect();
      const dpr = 2;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      const ctx = cv.getContext('2d');
      ctx.lineWidth = 2.6 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#13235b';
      let drawing = false, used = false;
      const p = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * dpr, (e.clientY - b.top) * dpr]; };
      cv.addEventListener('pointerdown', e => { drawing = true; used = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...p(e)); });
      cv.addEventListener('pointermove', e => { if (!drawing) return; ctx.lineTo(...p(e)); ctx.stroke(); });
      cv.addEventListener('pointerup', () => { drawing = false; });
      host.querySelector('[data-a=clear]').onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); used = false; };
      host.querySelector('[data-a=ok]').onclick = () => {
        if (!used) return resolve(null);
        // Recadre sur le tracé pour éviter une grande marge blanche dans le PDF
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
        for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) {
          if (d[(y * cv.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        const m = 10, w = Math.max(1, x1 - x0 + 2 * m), h = Math.max(1, y1 - y0 + 2 * m);
        const out = document.createElement('canvas');
        out.width = w; out.height = h;
        out.getContext('2d').drawImage(cv, x0 - m, y0 - m, w, h, 0, 0, w, h);
        resolve(out.toDataURL('image/png'));
      };
    });
  }

  return { annotate, signature, loadImg, onBack: null };
})();
