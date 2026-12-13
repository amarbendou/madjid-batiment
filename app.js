// Madjid Batiment — assistant du conducteur de travaux.
// Écrans : Accueil, Chantiers (photos, réserves, journal, équipe, rapports), Tâches, Plus (annuaire, réglages, sauvegarde).
'use strict';

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return isoDate(d); };
const nowLocal = () => { const d = new Date(); return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${y}`; };
const fmtLong = iso => new Date(iso.slice(0, 10) + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = iso => new Date(iso.slice(0, 10) + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);
const safeName = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'chantier';

const Cap = window.Capacitor;
const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const plug = n => (isNative && Cap.Plugins) ? Cap.Plugins[n] : null;

const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  check2: '<path d="m5 12 5 5 9-10"/>',
  menu: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  msg: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
  pen: '<path d="m15 5 4 4L8 20H4v-4z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  map: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
  open: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  burst: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  sign: '<path d="M3 17c3-5 5-9 7-9s-1 9 1 9 3-4 4-4 1 3 3 3h3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  helmet: '<path d="M3 18h18M5 18v-3a7 7 0 0 1 14 0v3"/><path d="M10 8V5h4v3"/>',
};
const ic = n => `<svg viewBox="0 0 24 24">${IC[n] || ''}</svg>`;

const LOTS = ['Gros œuvre', 'Terrassement / VRD', 'Démolition / Désamiantage', 'Charpente', 'Couverture / Zinguerie', 'Étanchéité', 'Façade / Ravalement', 'Menuiseries extérieures', 'Menuiseries intérieures', 'Serrurerie / Métallerie', 'Plâtrerie / Cloisons', 'Isolation', 'Faux plafonds', 'Électricité', 'Plomberie / Sanitaire', 'CVC / Chauffage', 'Carrelage / Faïence', 'Revêtements de sol', 'Peinture', 'Ascenseur', 'Espaces verts', 'Divers'];
const ROLES = ["Maître d'ouvrage", "Maître d'œuvre / Architecte", 'Bureau de contrôle', 'Coordinateur SPS', 'Bureau d\'études', 'Fournisseur', ...LOTS];
const STATUTS = ['Préparation', 'En cours', 'Suspendu', 'Réception', 'Terminé'];
const METEO = ['Ensoleillé', 'Nuageux', 'Couvert', 'Pluie', 'Orage', 'Vent fort', 'Neige', 'Gel', 'Canicule'];
const PRIOS = ['Mineure', 'Majeure', 'Bloquante'];
const NATURES = ['Accident du travail', "Presqu'accident", 'Dégât matériel', 'Non-conformité', 'Malfaçon', 'Vol / Vandalisme', 'Pollution / Environnement', 'Autre'];
const RTYPES = {
  cr: { label: 'Compte-rendu de chantier', ic: 'file', desc: 'Visite / réunion : présents, avancement, décisions, actions, photos' },
  photo: { label: 'Rapport photographique', ic: 'image', desc: 'Reportage photo légendé, 1 à 6 photos par page' },
  reserves: { label: 'Liste des réserves', ic: 'alert', desc: 'Réserves avec lot, entreprise, échéance, statut et photos' },
  journal: { label: 'Journal de chantier', ic: 'book', desc: 'Météo, effectifs, travaux, livraisons sur une période' },
  incident: { label: "Rapport d'incident", ic: 'helmet', desc: 'Accident, presqu\'accident, dégât, non-conformité' },
};

const statutBadge = s => `<span class="badge ${{ 'En cours': 'acc', 'Préparation': '', 'Suspendu': 'warn', 'Réception': 'ok', 'Terminé': 'ok' }[s] || ''}">${esc(s || 'En cours')}</span>`;
const prioBadge = p => `<span class="badge ${{ Mineure: '', Majeure: 'warn', Bloquante: 'bad' }[p] || ''}">${esc(p || 'Mineure')}</span>`;
const progBar = pct => `<div class="prog-row"><div class="prog"><i style="width:${+pct || 0}%"></i></div><b>${+pct || 0} %</b></div>`;

/* ---------- Champs de formulaire ---------- */
const fld = (label, inner) => `<label class="field"><span>${label}</span>${inner}</label>`;
const inp = (name, val = '', type = 'text', extra = '') => `<input type="${type}" name="${name}" value="${esc(val)}" ${extra}>`;
const area = (name, val = '', ph = '', rows) => `<textarea name="${name}" placeholder="${esc(ph)}"${rows ? ` style="min-height:${rows * 24}px"` : ''}>${esc(val)}</textarea>`;
const sel = (name, opts, val, empty) => `<select name="${name}">${empty != null ? `<option value="">${esc(empty)}</option>` : ''}${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
const chk = (name, on, label) => `<label class="check"><input type="checkbox" name="${name}"${on ? ' checked' : ''}> ${label}</label>`;
function formData(root) {
  const o = {};
  $$('[name]', root).forEach(el => { o[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
  return o;
}

/* ---------- État + navigation ---------- */
const S = { settings: {}, stack: [], lastChantier: null };
const VIEWS = {};

async function render(keepScroll) {
  const v = S.stack[S.stack.length - 1];
  let out;
  try { out = await VIEWS[v.name](v.params || {}); }
  catch (e) { console.error(e); toast('Erreur : ' + (e.message || e)); return; }
  if (v !== S.stack[S.stack.length - 1] || !out) return;
  $('#topTitle').textContent = out.title || 'Madjid Batiment';
  $('#topSub').textContent = out.sub || '';
  $('#backBtn').hidden = S.stack.length < 2;
  const acts = $('#topActions');
  acts.innerHTML = '';
  for (const a of out.actions || []) {
    const b = document.createElement('button');
    b.className = 'top-btn'; b.innerHTML = ic(a.ic); b.setAttribute('aria-label', a.label); b.onclick = a.fn;
    acts.appendChild(b);
  }
  const main = $('#main');
  main.innerHTML = out.html;
  if (out.after) out.after(main);
  const tab = S.stack[0].name;
  $$('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  window.scrollTo(0, keepScroll ? (v.scroll || 0) : 0);
}
function go(name, params = {}) {
  const cur = S.stack[S.stack.length - 1];
  if (cur) cur.scroll = window.scrollY;
  S.stack.push({ name, params });
  render();
}
function replace(name, params = {}) { S.stack.pop(); S.stack.push({ name, params }); render(); }
function back() { if (S.stack.length > 1) { S.stack.pop(); render(true); } }
function root(name) { S.stack = [{ name, params: {} }]; render(); }
function refresh() { const v = S.stack[S.stack.length - 1]; v.scroll = window.scrollY; render(true); }
function setParam(k, val) { const v = S.stack[S.stack.length - 1]; v.params = Object.assign({}, v.params, { [k]: val }); refresh(); }

/* ---------- Feuille modale, toast, attente ---------- */
let sheetResolve = null;
function openSheet(html, setup) {
  return new Promise(resolve => {
    closeSheet();
    sheetResolve = resolve;
    $('#sheetBody').innerHTML = html;
    $('#sheet').hidden = false;
    $('#sheet .sheet-panel').scrollTop = 0;
    if (setup) setup($('#sheetBody'), v => { const r = sheetResolve; sheetResolve = null; $('#sheet').hidden = true; if (r) r(v); });
  });
}
function closeSheet(v) {
  if ($('#sheet').hidden) return;
  $('#sheet').hidden = true;
  const r = sheetResolve; sheetResolve = null;
  if (r) r(v);
}
let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
function busy(text) {
  $('#busy').hidden = !text;
  if (text) $('#busyText').textContent = text;
}

/* ---------- Réglages ---------- */
const DEFAULT_SETTINGS = { id: 'settings', societe: 'Madjid Batiment', nom: '', fonction: 'Conducteur de travaux', tel: '', email: '', signature: '', logo: '', stamp: true, gallery: true, hq: false, perPage: '2', theme: '' };
async function saveSettings() { await DB.put('kv', Object.assign({}, S.settings, { id: 'settings' })); applyTheme(); }
function applyTheme() {
  if (S.settings.theme) document.documentElement.dataset.theme = S.settings.theme;
  else delete document.documentElement.dataset.theme;
}

/* ---------- Natif : appareil photo, fichiers, partage ---------- */
function fileToDataUrl(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
}
// Logo : redimensionné (600 px max) et converti en PNG pour garder la transparence.
async function prepareLogo(file) {
  const url = await fileToDataUrl(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const k = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/png');
}
function pickFiles(accept, multiple, capture) {
  return new Promise(resolve => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; i.multiple = !!multiple;
    if (capture) i.setAttribute('capture', 'environment');
    i.onchange = () => resolve([...i.files]);
    i.click();
  });
}
const isCancel = e => /cancel|annul|no image|No photo/i.test((e && (e.message || e.errorMessage)) || String(e));

async function cameraShot() {
  const Cam = plug('Camera');
  if (Cam) {
    try {
      const p = await Cam.getPhoto({ quality: 85, resultType: 'dataUrl', source: 'CAMERA', width: S.settings.hq ? 2400 : 1800, correctOrientation: true, saveToGallery: !!S.settings.gallery, allowEditing: false });
      return p.dataUrl;
    } catch (e) {
      if (isCancel(e)) return null;
      throw e;
    }
  }
  const f = await pickFiles('image/*', false, true);
  return f[0] ? fileToDataUrl(f[0]) : null;
}
async function galleryPick() {
  const Cam = plug('Camera');
  if (Cam && Cam.pickImages) {
    try {
      const r = await Cam.pickImages({ quality: 85, width: S.settings.hq ? 2400 : 1800, correctOrientation: true, limit: 0 });
      const out = [];
      for (const ph of r.photos || []) {
        const blob = await (await fetch(ph.webPath)).blob();
        out.push(await fileToDataUrl(blob));
      }
      return out;
    } catch (e) {
      if (isCancel(e)) return [];
      throw e;
    }
  }
  const files = await pickFiles('image/*', true);
  return Promise.all(files.map(fileToDataUrl));
}

async function processImage(dataUrl, stamp) {
  const img = await Draw.loadImg(dataUrl);
  const max = S.settings.hq ? 2400 : 1600;
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  if (stamp) {
    const fs = Math.round(Math.max(w, h) / 58), p = Math.round(fs * 0.45);
    ctx.font = `600 ${fs}px sans-serif`;
    const tw = ctx.measureText(stamp).width;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(w - tw - p * 4, h - fs - p * 4, tw + p * 2, fs + p * 2);
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'top';
    ctx.fillText(stamp, w - tw - p * 3, h - fs - p * 3);
  }
  return cv.toDataURL('image/jpeg', 0.8);
}
async function makeThumb(dataUrl) {
  const img = await Draw.loadImg(dataUrl);
  const k = Math.min(1, 360 / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', 0.65);
}
async function savePhoto(chantierId, raw, meta = {}, stampIt = true) {
  const c = await DB.get('chantiers', chantierId);
  const date = nowLocal();
  const stamp = stampIt && S.settings.stamp ? `${fmtDate(date)} ${date.slice(11)} · ${(c && c.nom) || ''}` : '';
  const data = await processImage(raw, stamp);
  const rec = Object.assign({ id: uid(), chantierId, date, legende: '', lot: '', zone: '', annotated: false }, meta);
  rec.thumb = await makeThumb(data);
  await DB.put('photodata', { id: rec.id, data });
  await DB.put('photos', rec);
  if (c) { c.updatedAt = new Date().toISOString(); await DB.put('chantiers', c); }
  S.lastChantier = chantierId;
  return rec;
}
async function photoData(id) { const r = await DB.get('photodata', id); return r && r.data; }

async function writeFile(path, data, encoding) {
  const FS = plug('Filesystem');
  const opts = { path: 'Madjid Batiment/' + path, data, directory: 'DOCUMENTS', recursive: true };
  if (encoding) opts.encoding = encoding;
  try {
    const r = await FS.writeFile(opts);
    return { uri: r.uri, where: 'Documents › Madjid Batiment › ' + path.split('/').slice(0, -1).join(' › ') };
  } catch (e) {
    const r = await FS.writeFile(Object.assign(opts, { directory: 'EXTERNAL' }));
    return { uri: r.uri, where: "dossier de l'application" };
  }
}
async function savePdf(doc, folder, filename) {
  if (!isNative) {
    // Version web : le PDF est gardé dans l'application pour pouvoir le rouvrir / l'envoyer plus tard.
    const uri = 'pdf:' + uid();
    await DB.put('pdfdata', { id: uri, filename, blob: doc.output('blob') });
    return { uri, where: "l'application (Plus › Tous mes rapports)" };
  }
  const b64 = doc.output('datauristring').split(',').pop();
  return writeFile(folder + '/' + filename, b64);
}
// Version web : retrouve un PDF gardé dans l'application.
async function webFile(uri) {
  const rec = uri && uri.startsWith('pdf:') ? await DB.get('pdfdata', uri) : null;
  if (!rec) toast("PDF introuvable : il a été créé avant la mise à jour, générez-le à nouveau", 4000);
  return rec && new File([rec.blob], rec.filename, { type: rec.blob.type || 'application/pdf' });
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function openFile(uri, type = 'application/pdf') {
  if (!isNative) {
    const f = await webFile(uri); if (!f) return;
    // Android n'affiche pas un PDF dans le navigateur : on le télécharge, il s'ouvre depuis la notification.
    if (/Android/i.test(navigator.userAgent)) { downloadBlob(f, f.name); return toast("PDF téléchargé — touchez la notification pour l'ouvrir", 4000); }
    const url = URL.createObjectURL(f);
    if (!window.open(url, '_blank')) downloadBlob(f, f.name);
    return;
  }
  const FO = plug('FileOpener');
  if (!FO || !uri) return toast('Ouverture impossible ici');
  try { await FO.open({ filePath: uri, contentType: type, openWithDefault: true }); }
  catch (e) { toast("Aucune appli pour ouvrir ce fichier — utilisez Partager"); }
}
async function webShare(file, title) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title, text: title }); }
    catch (e) { if (e.name !== 'AbortError') { downloadBlob(file, file.name); toast('Partage impossible : fichier téléchargé'); } }
  } else { downloadBlob(file, file.name); toast('Fichier téléchargé : joignez-le à votre mail / message', 4000); }
}
async function shareFile(uri, title) {
  if (!isNative) { const f = await webFile(uri); if (f) await webShare(f, title); return; }
  const Sh = plug('Share');
  if (!Sh || !uri) return toast('Partage indisponible ici');
  try { await Sh.share({ title, text: title, files: [uri], dialogTitle: 'Envoyer' }); }
  catch (e) { if (!isCancel(e)) toast('Partage impossible : ' + (e.message || e)); }
}
async function sharePhoto(id, legende) {
  const data = await photoData(id);
  if (!isNative) { const blob = await (await fetch(data)).blob(); return webShare(new File([blob], 'photo-' + id + '.jpg', { type: 'image/jpeg' }), legende || 'Photo de chantier'); }
  const FS = plug('Filesystem');
  const r = await FS.writeFile({ path: 'partage/photo-' + id + '.jpg', data: data.split(',').pop(), directory: 'CACHE', recursive: true });
  await shareFile(r.uri, legende || 'Photo de chantier');
}

/* ---------- Choix du chantier ---------- */
async function pickChantier(title = 'Quel chantier ?') {
  const all = (await DB.all('chantiers')).filter(c => c.statut !== 'Terminé');
  if (!all.length) {
    toast("Créez d'abord un chantier");
    go('chantierForm', {});
    return null;
  }
  if (all.length === 1) return all[0].id;
  all.sort((a, b) => (b.id === S.lastChantier) - (a.id === S.lastChantier) || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return openSheet(`<div class="sheet-title">${esc(title)}</div><div class="list">${all.map(c => `
    <div class="row" data-id="${c.id}"><div class="ic-box">${ic('building')}</div><div class="grow"><div class="t">${esc(c.nom)}</div><div class="s">${esc(c.adresse || c.client || '')}</div></div>${c.id === S.lastChantier ? '<span class="badge acc">Récent</span>' : ''}</div>`).join('')}</div>`,
    (el, done) => $$('[data-id]', el).forEach(r => r.onclick = () => done(r.dataset.id)));
}

/* ---------- Actions photo ---------- */
async function takePhoto(chantierId, meta) {
  chantierId = chantierId || await pickChantier('Photo pour quel chantier ?');
  if (!chantierId) return null;
  let raw;
  try { raw = await cameraShot(); } catch (e) { toast('Appareil photo : ' + (e.message || e)); return null; }
  if (!raw) return null;
  busy('Enregistrement…');
  try {
    const rec = await savePhoto(chantierId, raw, meta);
    return rec;
  } finally { busy(); }
}
async function takeAndOpen(chantierId) {
  const rec = await takePhoto(chantierId);
  if (rec) go('photo', { id: rec.id, fresh: true });
}
async function burst(chantierId) {
  let n = 0;
  toast('Mode rafale : annulez l\'appareil photo pour terminer', 3500);
  while (true) {
    let raw;
    try { raw = await cameraShot(); } catch (e) { toast('Appareil photo : ' + (e.message || e)); break; }
    if (!raw) break;
    busy('Enregistrement…');
    try { await savePhoto(chantierId, raw); n++; } finally { busy(); }
  }
  if (n) { toast(`${n} photo${n > 1 ? 's' : ''} enregistrée${n > 1 ? 's' : ''}`); refresh(); }
}
async function importPhotos(chantierId) {
  let list;
  try { list = await galleryPick(); } catch (e) { toast('Galerie : ' + (e.message || e)); return; }
  if (!list.length) return;
  for (let i = 0; i < list.length; i++) {
    busy(`Import ${i + 1} / ${list.length}…`);
    try { await savePhoto(chantierId, list[i], {}, false); } catch (e) { console.error(e); }
  }
  busy();
  toast(`${list.length} photo${list.length > 1 ? 's' : ''} importée${list.length > 1 ? 's' : ''}`);
  refresh();
}

/* ---------- Composants ---------- */
function chantierCard(c, nPhotos, nRes) {
  let delai = '';
  if (c.finPrevue && c.statut !== 'Terminé') {
    const j = daysBetween(today(), c.finPrevue);
    delai = j >= 0 ? `<span class="badge">J-${j}</span>` : `<span class="badge bad">Retard ${-j} j</span>`;
  }
  return `<div class="card" data-ch="${c.id}" data-search="${esc((c.nom + ' ' + (c.adresse || '') + ' ' + (c.client || '') + ' ' + (c.ref || '')).toLowerCase())}" style="cursor:pointer">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
      <div style="min-width:0"><div style="font-weight:700;font-size:16px">${esc(c.nom)}</div>
      <div class="small muted">${esc(c.adresse || c.client || '')}</div></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">${statutBadge(c.statut)}${delai}</div>
    </div>
    <div class="mt">${progBar(c.avancement)}</div>
    <div class="small muted" style="margin-top:6px;display:flex;gap:14px">
      <span>${nPhotos} photo${nPhotos > 1 ? 's' : ''}</span><span${nRes ? ' style="color:var(--bad);font-weight:600"' : ''}>${nRes} réserve${nRes > 1 ? 's' : ''} ouverte${nRes > 1 ? 's' : ''}</span>
    </div></div>`;
}
function taskRow(t, chMap) {
  const late = t.echeance && !t.fait && t.echeance < today();
  const when = t.echeance ? (t.echeance === today() ? "Aujourd'hui" : t.echeance === addDays(today(), 1) ? 'Demain' : fmtShort(t.echeance)) : '';
  const c = chMap && t.chantierId && chMap[t.chantierId];
  return `<div class="task${t.fait ? ' done' : ''}" data-task="${t.id}">
    <input type="checkbox" data-done="${t.id}"${t.fait ? ' checked' : ''} aria-label="Fait">
    <div class="grow"><div class="t">${esc(t.titre)}</div>
    <div class="s">${[when ? `<span class="${late ? 'late' : ''}">${late ? 'En retard · ' : ''}${esc(when)}${t.heure ? ' ' + esc(t.heure) : ''}</span>` : '', c ? esc(c.nom) : ''].filter(Boolean).join(' · ')}</div></div>
    ${t.priorite === 'Haute' ? '<span class="badge bad">!</span>' : ''}</div>`;
}
function wireTasks(root) {
  $$('[data-done]', root).forEach(cb => cb.onchange = async () => {
    const t = await DB.get('taches', cb.dataset.done);
    t.fait = cb.checked; t.faitLe = cb.checked ? today() : '';
    await DB.put('taches', t);
    cb.closest('.task').classList.toggle('done', cb.checked);
    if (cb.checked) toast('Tâche terminée ✓');
  });
  $$('[data-task] .grow', root).forEach(g => g.onclick = async () => {
    const t = await DB.get('taches', g.closest('[data-task]').dataset.task);
    if (await editTask(t)) refresh();
  });
}
async function editTask(t, defaults = {}) {
  const isNew = !t;
  t = t || Object.assign({ id: uid(), titre: '', echeance: '', heure: '', chantierId: S.lastChantier || '', priorite: 'Normale', notes: '', fait: false, createdAt: new Date().toISOString() }, defaults);
  const chs = await DB.all('chantiers');
  return openSheet(`<div class="sheet-title">${isNew ? 'Nouvelle tâche' : 'Modifier la tâche'}</div>
    ${fld('Tâche', inp('titre', t.titre, 'text', 'placeholder="Ex. : relancer le plombier pour le devis"'))}
    <div class="two">${fld('Échéance', inp('echeance', t.echeance, 'date'))}${fld('Heure', inp('heure', t.heure, 'time'))}</div>
    ${fld('Chantier', sel('chantierId', chs.map(c => [c.id, c.nom]), t.chantierId, '— Aucun —'))}
    ${fld('Priorité', sel('priorite', ['Normale', 'Haute'], t.priorite))}
    ${fld('Notes', area('notes', t.notes, '', 3))}
    <div class="btns">${isNew ? '' : `<button class="btn danger" data-a="del">${ic('trash')} Supprimer</button>`}<button class="btn primary" data-a="ok">Enregistrer</button></div>`,
    (el, done) => {
      if (isNew) setTimeout(() => $('[name=titre]', el).focus(), 200);
      $('[data-a=ok]', el).onclick = async () => {
        const f = formData(el);
        if (!f.titre) return toast('Indiquez la tâche');
        Object.assign(t, f, { chantierId: f.chantierId || null });
        await DB.put('taches', t);
        done(true);
      };
      const del = $('[data-a=del]', el);
      if (del) del.onclick = async () => { if (confirm('Supprimer cette tâche ?')) { await DB.del('taches', t.id); done(true); } };
    });
}

function photoGrid(photos, opts = {}) {
  return `<div class="pgrid">${photos.map(p => `<button type="button" class="ph${opts.sel && opts.sel.has(p.id) ? ' sel' : ''}" data-pid="${p.id}" data-date="${(p.date || '').slice(0, 10)}">
    <img src="${p.thumb}" loading="lazy" alt="">${opts.pick ? `<span class="tick">${ic('check2')}</span>` : (p.annotated ? `<span class="mark">${ic('pen')}</span>` : '')}
    <span class="cap">${esc(p.legende || p.date.slice(11, 16))}</span></button>`).join('')}</div>`;
}
// Sélecteur de photos pour les rapports : renvoie une fonction qui donne les ids cochés.
function wirePicker(root, refDateFn) {
  const update = () => { const n = $$('.ph.sel', root).length; const c = $('[data-pp-count]', root); if (c) c.textContent = `${n} photo${n > 1 ? 's' : ''} sélectionnée${n > 1 ? 's' : ''}`; };
  $$('.ph', root).forEach(b => b.onclick = () => { b.classList.toggle('sel'); update(); });
  $$('[data-pp]', root).forEach(b => b.onclick = () => {
    const k = b.dataset.pp, ref = (refDateFn && refDateFn()) || today();
    $$('.ph', root).forEach(ph => {
      const d = ph.dataset.date;
      ph.classList.toggle('sel', k === 'all' || (k === 'day' && d === ref) || (k === 'week' && d > addDays(ref, -7) && d <= ref));
    });
    update();
  });
  update();
  return () => $$('.ph.sel', root).map(b => b.dataset.pid);
}
const pickerHtml = (photos, selSet) => photos.length ? `
  <div class="chips"><button type="button" class="chip" data-pp="all">Toutes</button><button type="button" class="chip" data-pp="none">Aucune</button><button type="button" class="chip" data-pp="day">Du jour</button><button type="button" class="chip" data-pp="week">7 derniers jours</button></div>
  <div class="small muted" data-pp-count style="margin:0 2px 6px"></div>${photoGrid(photos, { pick: true, sel: selSet })}` : '<div class="muted small">Aucune photo sur ce chantier pour l\'instant.</div>';

/* ================= ÉCRANS ================= */

VIEWS.home = async () => {
  const [ch, res, tasks, photos] = await Promise.all([DB.all('chantiers'), DB.all('reserves'), DB.all('taches'), DB.all('photos')]);
  const t = today();
  const actifs = ch.filter(c => c.statut !== 'Terminé').sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  const open = res.filter(r => r.statut !== 'levée');
  const todo = tasks.filter(x => !x.fait);
  const late = todo.filter(x => x.echeance && x.echeance < t).sort((a, b) => a.echeance.localeCompare(b.echeance));
  const next = todo.filter(x => x.echeance && x.echeance >= t).sort((a, b) => (a.echeance + (a.heure || '')).localeCompare(b.echeance + (b.heure || ''))).slice(0, 5);
  const undated = todo.filter(x => !x.echeance).slice(0, 3);
  const shown = [...late, ...next, ...undated];
  const nToday = photos.filter(p => (p.date || '').startsWith(t)).length;
  const chMap = Object.fromEntries(ch.map(c => [c.id, c]));
  const prenom = (S.settings.nom || '').trim().split(/\s+/)[0];
  const hello = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir';
  const countBy = (list, id) => list.filter(x => x.chantierId === id).length;

  const html = `
    <div class="hello">${hello}${prenom ? ' ' + esc(prenom) : ''}</div>
    <div class="hello-sub">${esc(fmtLong(t))}</div>
    ${!ch.length ? `<div class="card center" style="margin-bottom:14px"><div style="font-weight:700;font-size:16px;margin-bottom:4px">Bienvenue dans Madjid Batiment</div>
      <div class="muted small" style="margin-bottom:12px">Commencez par créer votre premier chantier : vous pourrez ensuite y ranger vos photos, réserves, journaux et rapports PDF.</div>
      <button class="btn primary" data-newch>${ic('plus')} Créer un chantier</button></div>` : ''}
    <div class="stats">
      <div class="stat" data-go="chantiers"><div class="v">${actifs.length}</div><div class="l">Chantier${actifs.length > 1 ? 's' : ''} actif${actifs.length > 1 ? 's' : ''}</div></div>
      <div class="stat${open.length ? ' alert' : ''}" data-go="reservesAll"><div class="v">${open.length}</div><div class="l">Réserve${open.length > 1 ? 's' : ''} ouverte${open.length > 1 ? 's' : ''}</div></div>
      <div class="stat${late.length ? ' alert' : ''}" data-go="taches"><div class="v">${todo.length}</div><div class="l">Tâche${todo.length > 1 ? 's' : ''} à faire${late.length ? ` · ${late.length} en retard` : ''}</div></div>
      <div class="stat" data-go="chantiers"><div class="v">${nToday}</div><div class="l">Photo${nToday > 1 ? 's' : ''} aujourd'hui</div></div>
    </div>
    <h2>Actions rapides</h2>
    <div class="quick">
      <button data-q="photo"><span class="ic-box">${ic('camera')}</span>Photo</button>
      <button data-q="cr"><span class="ic-box">${ic('file')}</span>Compte-rendu</button>
      <button data-q="reserve"><span class="ic-box">${ic('alert')}</span>Réserve</button>
      <button data-q="journal"><span class="ic-box">${ic('book')}</span>Journal</button>
    </div>
    <h2>À faire <a class="link" data-go="taches">Tout voir</a></h2>
    <div class="list">${shown.length ? shown.map(x => taskRow(x, chMap)).join('') : `<div class="empty small">Rien en attente. <a data-newtask>Ajouter une tâche</a></div>`}</div>
    ${actifs.length ? `<h2>Chantiers en cours</h2>${actifs.map(c => chantierCard(c, countBy(photos, c.id), countBy(open, c.id))).join('')}` : ''}`;

  return {
    title: S.settings.societe || 'Madjid Batiment', html,
    actions: [{ ic: 'plus', label: 'Nouvelle tâche', fn: async () => { if (await editTask()) refresh(); } }],
    after(el) {
      $$('[data-go]', el).forEach(b => b.onclick = () => (b.dataset.go === 'chantiers' || b.dataset.go === 'taches') ? root(b.dataset.go) : go(b.dataset.go));
      $$('[data-ch]', el).forEach(b => b.onclick = () => go('chantier', { id: b.dataset.ch }));
      const nc = $('[data-newch]', el); if (nc) nc.onclick = () => go('chantierForm', {});
      const nt = $('[data-newtask]', el); if (nt) nt.onclick = async () => { if (await editTask()) refresh(); };
      wireTasks(el);
      $$('[data-q]', el).forEach(b => b.onclick = async () => {
        const q = b.dataset.q;
        if (q === 'photo') return takeAndOpen();
        const id = await pickChantier();
        if (!id) return;
        S.lastChantier = id;
        if (q === 'cr') go('rapport', { chantierId: id, type: 'cr' });
        else if (q === 'reserve') go('reserve', { chantierId: id });
        else if (q === 'journal') openJournalDay(id, today());
      });
    },
  };
};

VIEWS.chantiers = async p => {
  const [ch, photos, res] = await Promise.all([DB.all('chantiers'), DB.all('photos'), DB.all('reserves')]);
  const f = p.f || 'Actifs';
  const list = ch.filter(c => f === 'Tous' || (f === 'Actifs' ? c.statut !== 'Terminé' : c.statut === f))
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  const count = (l, id, fn) => l.filter(x => x.chantierId === id && (!fn || fn(x))).length;
  const html = `
    ${ch.length > 3 ? `<input type="search" id="chSearch" placeholder="Rechercher un chantier, une adresse, un client…" style="margin-bottom:10px">` : ''}
    <div class="chips">${['Actifs', 'Tous', ...STATUTS].map(s => `<button class="chip${s === f ? ' on' : ''}" data-f="${s}">${s}</button>`).join('')}</div>
    ${list.length ? list.map(c => chantierCard(c, count(photos, c.id), count(res, c.id, r => r.statut !== 'levée'))).join('') :
      `<div class="empty"><div class="big">Aucun chantier ${f !== 'Tous' ? '« ' + esc(f) + ' »' : ''}</div>Appuyez sur + pour en créer un.</div>`}
    <button class="btn primary block mt" data-new>${ic('plus')} Nouveau chantier</button>`;
  return {
    title: 'Chantiers', sub: `${ch.length} au total`, html,
    actions: [{ ic: 'plus', label: 'Nouveau chantier', fn: () => go('chantierForm', {}) }],
    after(el) {
      $$('[data-f]', el).forEach(b => b.onclick = () => setParam('f', b.dataset.f));
      $$('[data-ch]', el).forEach(b => b.onclick = () => go('chantier', { id: b.dataset.ch }));
      $('[data-new]', el).onclick = () => go('chantierForm', {});
      const s = $('#chSearch', el);
      if (s) s.oninput = () => { const q = s.value.toLowerCase().trim(); $$('[data-ch]', el).forEach(c => c.hidden = q && !c.dataset.search.includes(q)); };
    },
  };
};

VIEWS.chantierForm = async p => {
  const c = p.id ? await DB.get('chantiers', p.id) : { id: uid(), nom: '', adresse: '', client: '', moe: '', ref: '', debut: today(), finPrevue: '', statut: 'En cours', avancement: 0, montant: '', notes: '', createdAt: new Date().toISOString() };
  const html = `
    <div class="form-card">
      ${fld('Nom du chantier *', inp('nom', c.nom, 'text', 'placeholder="Ex. : Résidence Les Tilleuls — 24 logements"'))}
      ${fld('Adresse', inp('adresse', c.adresse, 'text', 'placeholder="N°, rue, code postal, ville"'))}
      ${fld("Maître d'ouvrage (client)", inp('client', c.client))}
      ${fld("Maître d'œuvre / Architecte", inp('moe', c.moe))}
      ${fld('Référence / N° de marché', inp('ref', c.ref))}
    </div>
    <div class="form-card">
      <div class="two">${fld('Début des travaux', inp('debut', c.debut, 'date'))}${fld('Fin prévue', inp('finPrevue', c.finPrevue, 'date'))}</div>
      ${fld('Statut', sel('statut', STATUTS, c.statut))}
      ${fld(`Avancement : <b id="avv">${c.avancement || 0} %</b>`, inp('avancement', c.avancement || 0, 'range', 'min="0" max="100" step="5"'))}
      ${fld('Montant du marché HT (€)', inp('montant', c.montant, 'number', 'inputmode="decimal"'))}
      ${fld('Notes', area('notes', c.notes, 'Accès, codes portail, contraintes du site, horaires…'))}
    </div>
    <div class="sticky-actions">${p.id ? `<button class="btn danger" data-del>${ic('trash')}</button>` : ''}<button class="btn primary" data-save>${ic('check2')} Enregistrer</button></div>`;
  return {
    title: p.id ? 'Modifier le chantier' : 'Nouveau chantier', html,
    after(el) {
      const r = $('[name=avancement]', el);
      r.oninput = () => { $('#avv', el).textContent = r.value + ' %'; };
      $('[data-save]', el).onclick = async () => {
        const f = formData(el);
        if (!f.nom) return toast('Le nom du chantier est obligatoire');
        Object.assign(c, f, { avancement: +f.avancement, updatedAt: new Date().toISOString() });
        await DB.put('chantiers', c);
        S.lastChantier = c.id;
        toast('Chantier enregistré');
        if (p.id) back(); else replace('chantier', { id: c.id });
      };
      const d = $('[data-del]', el);
      if (d) d.onclick = async () => {
        if (!confirm(`Supprimer le chantier « ${c.nom} » et TOUTES ses photos, réserves, journaux et tâches ?`)) return;
        if (!confirm('Confirmez : cette suppression est définitive.')) return;
        busy('Suppression…');
        for (const s of ['photos', 'reserves', 'journal', 'taches', 'rapports']) {
          const recs = await DB.byChantier(s, c.id), ids = recs.map(x => x.id);
          if (s === 'rapports') await DB.delMany('pdfdata', recs.map(x => x.uri).filter(u => u && u.startsWith('pdf:')));
          await DB.delMany(s, ids);
          if (s === 'photos') await DB.delMany('photodata', ids);
        }
        const contacts = await DB.all('contacts');
        for (const k of contacts) if ((k.chantiers || []).includes(c.id)) { k.chantiers = k.chantiers.filter(x => x !== c.id); await DB.put('contacts', k); }
        await DB.del('chantiers', c.id);
        busy();
        toast('Chantier supprimé');
        root('chantiers');
      };
    },
  };
};

VIEWS.chantier = async p => {
  const c = await DB.get('chantiers', p.id);
  if (!c) { setTimeout(back); return null; }
  S.lastChantier = c.id;
  const tab = p.tab || 'photos';
  const [photos, res, jour, contacts, reps] = await Promise.all([DB.byChantier('photos', c.id), DB.byChantier('reserves', c.id), DB.byChantier('journal', c.id), DB.all('contacts'), DB.byChantier('rapports', c.id)]);
  const team = contacts.filter(k => (k.chantiers || []).includes(c.id));
  const openRes = res.filter(r => r.statut !== 'levée');
  const intemp = jour.filter(j => j.intemperie).length;
  let delai = '';
  if (c.finPrevue) { const j = daysBetween(today(), c.finPrevue); delai = j >= 0 ? `J-${j}` : `<span style="color:var(--bad)">Retard ${-j} j</span>`; }

  const head = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">${statutBadge(c.statut)}
        ${c.adresse ? `<a class="btn sm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.adresse)}">${ic('map')} Itinéraire</a>` : ''}</div>
      <dl class="kv">
        ${c.client ? `<dt>Client</dt><dd>${esc(c.client)}</dd>` : ''}
        ${c.moe ? `<dt>MOE</dt><dd>${esc(c.moe)}</dd>` : ''}
        ${c.ref ? `<dt>Réf.</dt><dd>${esc(c.ref)}</dd>` : ''}
        ${c.debut || c.finPrevue ? `<dt>Période</dt><dd>${fmtDate(c.debut) || '…'} → ${fmtDate(c.finPrevue) || '…'} ${delai ? '· ' + delai : ''}</dd>` : ''}
        ${intemp ? `<dt>Intempéries</dt><dd>${intemp} jour${intemp > 1 ? 's' : ''}</dd>` : ''}
      </dl>
      <div style="margin-top:12px"><div class="small muted" style="margin-bottom:2px">Avancement</div>
        <input type="range" id="avRange" min="0" max="100" step="5" value="${c.avancement || 0}"><div id="avTxt">${progBar(c.avancement)}</div></div>
      ${c.notes ? `<div class="small muted mt" style="white-space:pre-wrap">${esc(c.notes)}</div>` : ''}
    </div>
    <div class="subtabs">${[['photos', 'Photos', photos.length], ['reserves', 'Réserves', openRes.length], ['journal', 'Journal', jour.length], ['equipe', 'Équipe', team.length], ['rapports', 'Rapports', reps.length]]
      .map(([k, l, n]) => `<button data-tab2="${k}" class="${k === tab ? 'on' : ''}">${l}<span class="n">${n}</span></button>`).join('')}</div>`;

  let body = '';
  if (tab === 'photos') {
    const lots = [...new Set(photos.map(x => x.lot).filter(Boolean))].sort();
    const shown = photos.filter(x => !p.lot || x.lot === p.lot).sort((a, b) => b.date.localeCompare(a.date));
    const byDay = {};
    for (const ph of shown) (byDay[ph.date.slice(0, 10)] = byDay[ph.date.slice(0, 10)] || []).push(ph);
    body = `<div class="btns"><button class="btn primary" data-a="shot">${ic('camera')} Photo</button><button class="btn" data-a="burst">${ic('burst')} Rafale</button><button class="btn" data-a="import">${ic('image')} Importer</button></div>
      ${lots.length ? `<div class="chips mt"><button class="chip${!p.lot ? ' on' : ''}" data-lot="">Tous les lots</button>${lots.map(l => `<button class="chip${p.lot === l ? ' on' : ''}" data-lot="${esc(l)}">${esc(l)}</button>`).join('')}</div>` : ''}
      ${shown.length ? Object.entries(byDay).map(([d, l]) => `<div class="day-h">${esc(fmtLong(d))} · ${l.length}</div>${photoGrid(l)}`).join('') :
        `<div class="empty"><div class="big">Aucune photo</div>Prenez vos photos de chantier ici : elles sont horodatées et classées par jour.</div>`}`;
  } else if (tab === 'reserves') {
    const rf = p.rf || 'ouvertes';
    const list = res.filter(r => rf === 'toutes' || (rf === 'ouvertes' ? r.statut !== 'levée' : r.statut === 'levée')).sort((a, b) => a.numero - b.numero);
    body = `<div class="btns"><button class="btn primary" data-a="newres">${ic('plus')} Nouvelle réserve</button><button class="btn" data-a="pdfres">${ic('file')} PDF</button></div>
      <div class="chips mt">${[['ouvertes', `Ouvertes (${openRes.length})`], ['levees', `Levées (${res.length - openRes.length})`], ['toutes', `Toutes (${res.length})`]].map(([k, l]) => `<button class="chip${rf === k ? ' on' : ''}" data-rf="${k}">${l}</button>`).join('')}</div>
      ${list.length ? `<div class="list">${list.map(r => {
        const late = r.statut !== 'levée' && r.echeance && r.echeance < today();
        const th = r.photoIds && r.photoIds[0] && photos.find(x => x.id === r.photoIds[0]);
        return `<div class="row" data-res="${r.id}">${th ? `<img class="th" src="${th.thumb}" alt="">` : `<div class="ic-box">${ic('alert')}</div>`}
          <div class="grow"><div class="t">N° ${esc(r.numero)} — ${esc(r.description)}</div>
          <div class="s">${esc([r.lot, r.entreprise, r.localisation].filter(Boolean).join(' · '))}</div>
          <div class="s" style="margin-top:3px;display:flex;gap:6px;flex-wrap:wrap">${r.statut === 'levée' ? `<span class="badge ok">Levée ${fmtDate(r.leveeLe)}</span>` : prioBadge(r.priorite)}${r.echeance && r.statut !== 'levée' ? `<span class="badge ${late ? 'bad' : ''}">Échéance ${fmtDate(r.echeance)}</span>` : ''}</div></div>
          ${r.statut !== 'levée' ? `<button class="btn sm" data-lever="${r.id}">Lever</button>` : ''}</div>`;
      }).join('')}</div>` : `<div class="empty"><div class="big">Aucune réserve ${rf === 'toutes' ? '' : rf === 'ouvertes' ? 'ouverte' : 'levée'}</div>Notez les défauts constatés avec photo, lot, entreprise et échéance.</div>`}`;
  } else if (tab === 'journal') {
    const list = jour.sort((a, b) => b.date.localeCompare(a.date));
    const hasToday = list.some(j => j.date === today());
    body = `<button class="btn primary block" data-a="jtoday">${ic(hasToday ? 'edit' : 'plus')} ${hasToday ? 'Compléter le journal du jour' : "Journal d'aujourd'hui"}</button>
      ${list.length ? `<div class="list mt">${list.map(j => {
        const eff = (j.effectifs || []).reduce((s, e) => s + (+e.nb || 0), 0);
        return `<div class="row" data-j="${j.id}"><div class="ic-box">${ic('book')}</div><div class="grow"><div class="t" style="text-transform:capitalize">${esc(fmtLong(j.date))}</div>
          <div class="s">${esc([j.meteo, j.temperature ? j.temperature + ' °C' : '', eff ? eff + ' pers.' : ''].filter(Boolean).join(' · '))}</div>
          ${j.travaux ? `<div class="s">${esc(j.travaux.split('\n')[0])}</div>` : ''}</div>${j.intemperie ? '<span class="badge warn">Intempérie</span>' : ''}</div>`;
      }).join('')}</div>` : `<div class="empty"><div class="big">Journal vide</div>Chaque jour : météo, effectifs par entreprise, travaux réalisés, livraisons, incidents.</div>`}`;
  } else if (tab === 'equipe') {
    body = `<div class="btns"><button class="btn primary" data-a="newct">${ic('plus')} Nouvel intervenant</button><button class="btn" data-a="linkct">${ic('users')} Depuis l'annuaire</button></div>
      ${team.length ? `<div class="list mt">${team.sort((a, b) => (a.societe || a.nom).localeCompare(b.societe || b.nom)).map(contactRow).join('')}</div>` :
        `<div class="empty"><div class="big">Aucun intervenant</div>Ajoutez les entreprises, le MOE, le bureau de contrôle… pour les appeler en un geste et les citer dans vos comptes-rendus.</div>`}`;
  } else if (tab === 'rapports') {
    body = `<div class="list">${Object.entries(RTYPES).map(([k, t]) => `<div class="row" data-rt="${k}"><div class="ic-box">${ic(t.ic)}</div><div class="grow"><div class="t">${t.label}</div><div class="s">${t.desc}</div></div>${ic('chev').replace('<svg', '<svg class="chev"')}</div>`).join('')}</div>
      <h2>Rapports générés</h2>${reportList(reps.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))}`;
  }

  return {
    title: c.nom, sub: c.adresse || c.client || '', html: head + body,
    actions: [{ ic: 'edit', label: 'Modifier', fn: () => go('chantierForm', { id: c.id }) }],
    after(el) {
      const av = $('#avRange', el);
      av.oninput = () => { $('#avTxt', el).innerHTML = progBar(av.value); };
      av.onchange = async () => { c.avancement = +av.value; c.updatedAt = new Date().toISOString(); await DB.put('chantiers', c); toast(`Avancement : ${c.avancement} %`); };
      $$('[data-tab2]', el).forEach(b => b.onclick = () => setParam('tab', b.dataset.tab2));
      $$('[data-lot]', el).forEach(b => b.onclick = () => setParam('lot', b.dataset.lot));
      $$('[data-rf]', el).forEach(b => b.onclick = () => setParam('rf', b.dataset.rf));
      $$('.pgrid .ph', el).forEach(b => b.onclick = () => go('photo', { id: b.dataset.pid }));
      $$('[data-res]', el).forEach(b => b.onclick = e => { if (!e.target.closest('[data-lever]')) go('reserve', { chantierId: c.id, id: b.dataset.res }); });
      $$('[data-lever]', el).forEach(b => b.onclick = async () => {
        const r = await DB.get('reserves', b.dataset.lever);
        r.statut = 'levée'; r.leveeLe = today();
        await DB.put('reserves', r);
        toast(`Réserve n° ${r.numero} levée ✓`);
        refresh();
      });
      $$('[data-j]', el).forEach(b => b.onclick = () => go('journal', { chantierId: c.id, id: b.dataset.j }));
      $$('[data-rt]', el).forEach(b => b.onclick = () => go('rapport', { chantierId: c.id, type: b.dataset.rt }));
      wireContacts(el, c.id);
      wireReports(el);
      const A = a => $(`[data-a=${a}]`, el);
      if (A('shot')) A('shot').onclick = () => takeAndOpen(c.id);
      if (A('burst')) A('burst').onclick = () => burst(c.id);
      if (A('import')) A('import').onclick = () => importPhotos(c.id);
      if (A('newres')) A('newres').onclick = () => go('reserve', { chantierId: c.id });
      if (A('pdfres')) A('pdfres').onclick = () => go('rapport', { chantierId: c.id, type: 'reserves' });
      if (A('jtoday')) A('jtoday').onclick = () => openJournalDay(c.id, today());
      if (A('newct')) A('newct').onclick = () => go('contact', { chantierId: c.id });
      if (A('linkct')) A('linkct').onclick = async () => {
        const all = (await DB.all('contacts')).sort((a, b) => (a.societe || a.nom).localeCompare(b.societe || b.nom));
        if (!all.length) return toast("L'annuaire est vide : créez un intervenant");
        const ok = await openSheet(`<div class="sheet-title">Intervenants de ce chantier</div>
          <div class="list" style="padding:0 14px">${all.map(k => `<label class="check" style="border-top:1px solid var(--line);padding:12px 0"><input type="checkbox" value="${k.id}"${(k.chantiers || []).includes(c.id) ? ' checked' : ''}> <span><b>${esc(k.societe || k.nom)}</b><br><span class="small muted">${esc([k.nom !== k.societe ? k.nom : '', k.role].filter(Boolean).join(' · '))}</span></span></label>`).join('')}</div>
          <button class="btn primary block mt" data-ok>Valider</button>`,
          (s, done) => { $('[data-ok]', s).onclick = async () => {
            for (const cb of $$('input[type=checkbox]', s)) {
              const k = all.find(x => x.id === cb.value);
              const has = (k.chantiers || []).includes(c.id);
              if (cb.checked !== has) { k.chantiers = cb.checked ? [...(k.chantiers || []), c.id] : k.chantiers.filter(x => x !== c.id); await DB.put('contacts', k); }
            }
            done(true);
          }; });
        if (ok) refresh();
      };
    },
  };
};

async function openJournalDay(chantierId, date) {
  const j = (await DB.byChantier('journal', chantierId)).find(x => x.date === date);
  go('journal', { chantierId, id: j && j.id, date });
}

/* ---------- Photo ---------- */
VIEWS.photo = async p => {
  const ph = await DB.get('photos', p.id);
  if (!ph) { setTimeout(back); return null; }
  const pd = await DB.get('photodata', p.id);
  const c = await DB.get('chantiers', ph.chantierId);
  const zones = [...new Set((await DB.byChantier('photos', ph.chantierId)).map(x => x.zone).filter(Boolean))];
  const html = `
    <div class="photo-big"><img id="pimg" src="${pd ? pd.data : ph.thumb}" alt=""></div>
    <div class="btns mt">
      <button class="btn" data-a="annot">${ic('pen')} Annoter</button>
      <button class="btn" data-a="res">${ic('alert')} Réserve</button>
      <button class="btn" data-a="share">${ic('share')}</button>
      <button class="btn danger" data-a="del" style="flex:0 0 52px">${ic('trash')}</button>
    </div>
    ${pd && pd.original ? `<button class="btn sm mt" data-a="restore">${ic('undo')} Restaurer la photo d'origine</button>` : ''}
    <div class="form-card mt">
      ${fld('Légende / observation', area('legende', ph.legende, 'Ex. : Ferraillage dalle R+1 avant coulage — conforme au plan', 3))}
      <div class="two">${fld('Lot', sel('lot', LOTS, ph.lot, '—'))}${fld('Zone / localisation', inp('zone', ph.zone, 'text', 'list="zones" placeholder="Bât A, R+1…"'))}</div>
      <datalist id="zones">${zones.map(z => `<option value="${esc(z)}">`).join('')}</datalist>
      <div class="small muted" style="margin:-4px 0 10px">${esc(c ? c.nom : '')} · ${fmtDate(ph.date)} ${ph.date.slice(11, 16)} · enregistrement automatique</div>
    </div>
    ${p.fresh ? `<div class="sticky-actions"><button class="btn" data-a="done">${ic('check2')} Terminé</button><button class="btn primary" data-a="next">${ic('camera')} Photo suivante</button></div>` : ''}`;
  return {
    title: ph.legende || 'Photo', sub: c ? c.nom : '', html,
    after(el) {
      const saveMeta = async () => {
        Object.assign(ph, formData($('.form-card', el)));
        await DB.put('photos', ph);
        $('#topTitle').textContent = ph.legende || 'Photo';
      };
      $$('.form-card [name]', el).forEach(f => f.onchange = saveMeta);
      const A = a => $(`[data-a=${a}]`, el);
      A('annot').onclick = async () => {
        const cur = (await DB.get('photodata', ph.id)) || { id: ph.id, data: ph.thumb };
        const out = await Draw.annotate(cur.data);
        if (!out) return;
        busy('Enregistrement…');
        if (!cur.original) cur.original = cur.data;
        cur.data = out;
        await DB.put('photodata', cur);
        ph.thumb = await makeThumb(out); ph.annotated = true;
        await DB.put('photos', ph);
        busy();
        $('#pimg', el).src = out;
        toast('Annotations enregistrées');
      };
      A('res').onclick = async () => { await saveMeta(); go('reserve', { chantierId: ph.chantierId, photoIds: [ph.id], lot: ph.lot, localisation: ph.zone, description: ph.legende }); };
      A('share').onclick = async () => { await saveMeta(); sharePhoto(ph.id, ph.legende); };
      A('del').onclick = async () => {
        if (!confirm('Supprimer cette photo ?')) return;
        await DB.del('photos', ph.id); await DB.del('photodata', ph.id);
        toast('Photo supprimée'); back();
      };
      if (A('restore')) A('restore').onclick = async () => {
        if (!confirm("Retirer toutes les annotations et revenir à la photo d'origine ?")) return;
        const cur = await DB.get('photodata', ph.id);
        cur.data = cur.original; delete cur.original;
        await DB.put('photodata', cur);
        ph.thumb = await makeThumb(cur.data); ph.annotated = false;
        await DB.put('photos', ph);
        refresh();
      };
      if (A('done')) A('done').onclick = async () => { await saveMeta(); back(); };
      if (A('next')) A('next').onclick = async () => {
        await saveMeta();
        const rec = await takePhoto(ph.chantierId, { lot: ph.lot, zone: ph.zone });
        if (rec) replace('photo', { id: rec.id, fresh: true });
      };
    },
  };
};

/* ---------- Réserve ---------- */
VIEWS.reserve = async p => {
  const all = await DB.byChantier('reserves', p.chantierId);
  const r = p.id ? await DB.get('reserves', p.id) : (p._draft || (p._draft = {
    id: uid(), chantierId: p.chantierId, numero: all.reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1,
    description: p.description || '', lot: p.lot || '', entreprise: '', localisation: p.localisation || '', priorite: 'Majeure',
    echeance: addDays(today(), 15), statut: 'ouverte', leveeLe: '', photoIds: p.photoIds || [], constateLe: today(), notes: '', createdAt: new Date().toISOString(),
  }));
  if (!r) { setTimeout(back); return null; }
  const photos = await DB.byChantier('photos', p.chantierId);
  const linked = (r.photoIds || []).map(id => photos.find(x => x.id === id)).filter(Boolean);
  const contacts = (await DB.all('contacts')).filter(k => k.societe);
  const html = `
    <div class="form-card">
      <div class="two">${fld('N°', inp('numero', r.numero, 'number'))}${fld('Constatée le', inp('constateLe', r.constateLe, 'date'))}</div>
      ${fld('Description *', area('description', r.description, 'Ex. : Éclat sur appui de fenêtre, chambre 2', 3))}
      <div class="two">${fld('Lot', sel('lot', LOTS, r.lot, '—'))}${fld('Entreprise', inp('entreprise', r.entreprise, 'text', 'list="ents"'))}</div>
      <datalist id="ents">${[...new Set(contacts.map(k => k.societe))].map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      ${fld('Localisation', inp('localisation', r.localisation, 'text', 'placeholder="Bât A — R+1 — Logt 12 — Chambre 2"'))}
      <div class="two">${fld('Gravité', sel('priorite', PRIOS, r.priorite))}${fld('À lever avant le', inp('echeance', r.echeance, 'date'))}</div>
      <div class="two">${fld('Statut', sel('statut', [['ouverte', 'Ouverte'], ['levée', 'Levée']], r.statut))}${fld('Levée le', inp('leveeLe', r.leveeLe, 'date'))}</div>
      ${fld('Notes', area('notes', r.notes, '', 2))}
    </div>
    <div class="form-card"><h3>Photos</h3>
      <div id="resPh">${linked.length ? photoGrid(linked) : '<div class="small muted" style="margin-bottom:10px">Aucune photo liée.</div>'}</div>
      <div class="btns" style="margin:10px 0 12px"><button class="btn sm" data-a="shot">${ic('camera')} Prendre</button><button class="btn sm" data-a="choose">${ic('image')} Choisir</button></div>
    </div>
    <div class="sticky-actions">${p.id ? `<button class="btn danger" data-a="del" style="flex:0 0 56px">${ic('trash')}</button>` : ''}<button class="btn primary" data-a="save">${ic('check2')} Enregistrer</button></div>`;
  const keep = el => Object.assign(r, formData($('.form-card', el)), { numero: +$('[name=numero]', el).value || r.numero });
  return {
    title: p.id ? `Réserve n° ${r.numero}` : 'Nouvelle réserve', html,
    after(el) {
      const A = a => $(`[data-a=${a}]`, el);
      $('[name=statut]', el).onchange = e => { if (e.target.value === 'levée' && !$('[name=leveeLe]', el).value) $('[name=leveeLe]', el).value = today(); };
      $$('#resPh .ph', el).forEach(b => b.onclick = async () => {
        if (confirm('Retirer cette photo de la réserve ? (elle reste dans le chantier)')) { keep(el); r.photoIds = r.photoIds.filter(x => x !== b.dataset.pid); if (p.id) await DB.put('reserves', r); refresh(); }
      });
      A('shot').onclick = async () => {
        keep(el);
        const rec = await takePhoto(p.chantierId, { lot: r.lot, zone: r.localisation, legende: `Réserve n° ${r.numero}${r.description ? ' — ' + r.description : ''}` });
        if (rec) { r.photoIds = [...(r.photoIds || []), rec.id]; if (p.id) await DB.put('reserves', r); refresh(); }
      };
      A('choose').onclick = async () => {
        keep(el);
        if (!photos.length) return toast('Aucune photo dans ce chantier');
        const sorted = photos.sort((a, b) => b.date.localeCompare(a.date));
        const ids = await openSheet(`<div class="sheet-title">Photos de la réserve</div>${pickerHtml(sorted, new Set(r.photoIds))}<button class="btn primary block mt" data-ok>Valider</button>`,
          (s, done) => { const get = wirePicker(s); $('[data-ok]', s).onclick = () => done(get()); });
        if (ids) { r.photoIds = ids; if (p.id) await DB.put('reserves', r); refresh(); }
      };
      A('save').onclick = async () => {
        keep(el);
        if (!r.description) return toast('Décrivez la réserve');
        await DB.put('reserves', r);
        toast(`Réserve n° ${r.numero} enregistrée`);
        back();
      };
      if (A('del')) A('del').onclick = async () => { if (confirm('Supprimer cette réserve ?')) { await DB.del('reserves', r.id); back(); } };
    },
  };
};

VIEWS.reservesAll = async () => {
  const [res, ch, photos] = await Promise.all([DB.all('reserves'), DB.all('chantiers'), DB.all('photos')]);
  const map = Object.fromEntries(ch.map(c => [c.id, c]));
  const open = res.filter(r => r.statut !== 'levée' && map[r.chantierId]).sort((a, b) => (a.echeance || '9').localeCompare(b.echeance || '9'));
  const html = open.length ? `<div class="list">${open.map(r => {
    const late = r.echeance && r.echeance < today();
    const th = r.photoIds && r.photoIds[0] && photos.find(x => x.id === r.photoIds[0]);
    return `<div class="row" data-res="${r.id}" data-c="${r.chantierId}">${th ? `<img class="th" src="${th.thumb}" alt="">` : `<div class="ic-box">${ic('alert')}</div>`}
      <div class="grow"><div class="t">N° ${esc(r.numero)} — ${esc(r.description)}</div><div class="s">${esc(map[r.chantierId].nom)}${r.entreprise ? ' · ' + esc(r.entreprise) : ''}</div>
      <div class="s" style="margin-top:3px;display:flex;gap:6px">${prioBadge(r.priorite)}${r.echeance ? `<span class="badge ${late ? 'bad' : ''}">${fmtDate(r.echeance)}</span>` : ''}</div></div></div>`;
  }).join('')}</div>` : '<div class="empty"><div class="big">Aucune réserve ouverte</div>Bravo, tout est levé.</div>';
  return { title: 'Réserves ouvertes', sub: 'Tous chantiers, par échéance', html, after(el) { $$('[data-res]', el).forEach(b => b.onclick = () => go('reserve', { chantierId: b.dataset.c, id: b.dataset.res })); } };
};

/* ---------- Journal de chantier ---------- */
VIEWS.journal = async p => {
  const j = p.id ? await DB.get('journal', p.id) : (p._draft || (p._draft = { id: uid(), chantierId: p.chantierId, date: p.date || today(), meteo: '', temperature: '', intemperie: false, effectifs: [], travaux: '', livraisons: '', visites: '', incidents: '', observations: '' }));
  if (!j) { setTimeout(back); return null; }
  if (!j.effectifs.length) {
    // Pré-remplit avec les entreprises du chantier (ou celles du dernier journal)
    const prev = (await DB.byChantier('journal', p.chantierId)).filter(x => x.id !== j.id).sort((a, b) => b.date.localeCompare(a.date))[0];
    const team = (await DB.all('contacts')).filter(k => (k.chantiers || []).includes(p.chantierId) && k.societe);
    j.effectifs = prev && prev.effectifs.length ? prev.effectifs.map(e => ({ entreprise: e.entreprise, nb: '' })) : [...new Set(team.map(k => k.societe))].map(s => ({ entreprise: s, nb: '' }));
    if (!j.effectifs.length) j.effectifs = [{ entreprise: S.settings.societe || '', nb: '' }];
  }
  const nPh = (await DB.byChantier('photos', p.chantierId)).filter(x => x.date.startsWith(j.date)).length;
  const effRow = e => `<div class="drow"><input type="text" class="e-ent" value="${esc(e.entreprise)}" placeholder="Entreprise"><input type="number" class="e-nb" inputmode="numeric" value="${esc(e.nb)}" placeholder="Nb"><button type="button" class="xbtn" data-rm>${ic('x')}</button></div>`;
  const html = `
    <div class="form-card">
      ${fld('Date', inp('date', j.date, 'date'))}
      <div class="field"><span>Météo</span><div class="chips" style="flex-wrap:wrap">${METEO.map(m => `<button type="button" class="chip${j.meteo === m ? ' on' : ''}" data-m="${m}">${m}</button>`).join('')}</div></div>
      <div class="two">${fld('Température (°C)', inp('temperature', j.temperature, 'number', 'inputmode="numeric"'))}<div class="field"><span>&nbsp;</span>${chk('intemperie', j.intemperie, 'Arrêt intempérie')}</div></div>
    </div>
    <div class="form-card"><h3>Effectifs sur site <span class="muted small" id="effTot"></span></h3>
      <div id="effs">${j.effectifs.map(effRow).join('')}</div>
      <button type="button" class="btn sm" data-a="addeff" style="margin:4px 0 12px">${ic('plus')} Entreprise</button>
    </div>
    <div class="form-card">
      ${fld('Travaux réalisés', area('travaux', j.travaux, 'Ex. : Coulage dalle haute R+2, pose menuiseries Bât B…'))}
      ${fld('Livraisons / matériel', area('livraisons', j.livraisons, 'Ex. : 2 toupies béton C25/30, livraison plaques BA13', 2))}
      ${fld('Visites / réunions', area('visites', j.visites, 'Ex. : Visite bureau de contrôle, réunion de chantier hebdo', 2))}
      ${fld('Incidents / sécurité', area('incidents', j.incidents, 'Ex. : Garde-corps manquant R+2 — corrigé immédiatement', 2))}
      ${fld('Observations', area('observations', j.observations, '', 2))}
      <div class="small muted" style="margin:-4px 0 12px">${nPh} photo${nPh > 1 ? 's' : ''} prise${nPh > 1 ? 's' : ''} ce jour — incluses automatiquement dans le PDF du journal si vous le souhaitez.</div>
    </div>
    <div class="sticky-actions">${p.id ? `<button class="btn danger" data-a="del" style="flex:0 0 56px">${ic('trash')}</button>` : ''}<button class="btn" data-a="shot" style="flex:0 0 56px">${ic('camera')}</button><button class="btn primary" data-a="save">${ic('check2')} Enregistrer</button></div>`;
  const keep = el => {
    const f = formData(el);
    Object.assign(j, { date: f.date || j.date, temperature: f.temperature, intemperie: f.intemperie, travaux: f.travaux, livraisons: f.livraisons, visites: f.visites, incidents: f.incidents, observations: f.observations });
    j.meteo = ($('[data-m].on', el) || {}).dataset ? $('[data-m].on', el).dataset.m : '';
    j.effectifs = $$('#effs .drow', el).map(r => ({ entreprise: $('.e-ent', r).value.trim(), nb: $('.e-nb', r).value })).filter(e => e.entreprise || e.nb);
  };
  return {
    title: 'Journal de chantier', sub: fmtLong(j.date), html,
    after(el) {
      const tot = () => { const n = $$('.e-nb', el).reduce((s, i) => s + (+i.value || 0), 0); $('#effTot', el).textContent = n ? `· ${n} personne${n > 1 ? 's' : ''}` : ''; };
      const wireRows = () => { $$('[data-rm]', el).forEach(b => b.onclick = () => { b.parentElement.remove(); tot(); }); $$('.e-nb', el).forEach(i => i.oninput = tot); };
      wireRows(); tot();
      $$('[data-m]', el).forEach(b => b.onclick = () => { const on = b.classList.contains('on'); $$('[data-m]', el).forEach(x => x.classList.remove('on')); if (!on) b.classList.add('on'); });
      $('[data-a=addeff]', el).onclick = () => { $('#effs', el).insertAdjacentHTML('beforeend', effRow({ entreprise: '', nb: '' })); wireRows(); $$('.e-ent', el).pop().focus(); };
      $('[data-a=shot]', el).onclick = async () => { keep(el); await takePhoto(p.chantierId); toast('Photo ajoutée au chantier'); };
      $('[data-a=save]', el).onclick = async () => {
        keep(el);
        const dup = (await DB.byChantier('journal', p.chantierId)).find(x => x.date === j.date && x.id !== j.id);
        if (dup && !confirm('Un journal existe déjà pour cette date. Enregistrer quand même un second ?')) return;
        await DB.put('journal', j);
        toast('Journal enregistré');
        back();
      };
      const d = $('[data-a=del]', el);
      if (d) d.onclick = async () => { if (confirm('Supprimer ce journal ?')) { await DB.del('journal', j.id); back(); } };
    },
  };
};

/* ---------- Contacts ---------- */
function contactRow(k) {
  const tel = (k.tel || '').replace(/[^\d+]/g, '');
  const wa = tel.startsWith('+') ? tel.slice(1) : tel.startsWith('0') && tel.length === 10 ? '33' + tel.slice(1) : tel;
  return `<div class="row" data-ct="${k.id}"><div class="ic-box">${esc((k.societe || k.nom || '?').trim()[0].toUpperCase())}</div>
    <div class="grow"><div class="t">${esc(k.societe || k.nom)}</div><div class="s">${esc([k.societe ? k.nom : '', k.role].filter(Boolean).join(' · '))}</div></div>
    ${tel ? `<a class="top-btn" style="color:var(--ok)" href="tel:${esc(tel)}" aria-label="Appeler">${ic('phone')}</a><a class="top-btn" style="color:var(--muted)" href="https://wa.me/${esc(wa)}" aria-label="WhatsApp">${ic('msg')}</a>` : ''}
    ${k.email ? `<a class="top-btn" style="color:var(--muted)" href="mailto:${esc(k.email)}" aria-label="E-mail">${ic('mail')}</a>` : ''}</div>`;
}
function wireContacts(el, chantierId) {
  $$('[data-ct]', el).forEach(r => r.onclick = e => { if (!e.target.closest('a')) go('contact', { id: r.dataset.ct, chantierId }); });
}
VIEWS.contacts = async () => {
  const all = (await DB.all('contacts')).sort((a, b) => (a.societe || a.nom).localeCompare(b.societe || b.nom));
  const html = `${all.length > 5 ? '<input type="search" id="ctSearch" placeholder="Rechercher…" style="margin-bottom:10px">' : ''}
    ${all.length ? `<div class="list">${all.map(k => contactRow(k).replace('<div class="row"', `<div class="row" data-search="${esc([k.nom, k.societe, k.role, k.tel].join(' ').toLowerCase())}"`)).join('')}</div>` :
      '<div class="empty"><div class="big">Annuaire vide</div>Entreprises, sous-traitants, MOE, bureau de contrôle, fournisseurs…</div>'}
    <button class="btn primary block mt" data-new>${ic('plus')} Nouveau contact</button>`;
  return {
    title: 'Annuaire', sub: `${all.length} contact${all.length > 1 ? 's' : ''}`, html,
    actions: [{ ic: 'plus', label: 'Nouveau', fn: () => go('contact', {}) }],
    after(el) {
      wireContacts(el);
      $('[data-new]', el).onclick = () => go('contact', {});
      const s = $('#ctSearch', el);
      if (s) s.oninput = () => { const q = s.value.toLowerCase(); $$('[data-ct]', el).forEach(r => r.hidden = q && !r.dataset.search.includes(q)); };
    },
  };
};
VIEWS.contact = async p => {
  const k = p.id ? await DB.get('contacts', p.id) : { id: uid(), nom: '', societe: '', role: '', tel: '', email: '', notes: '', chantiers: p.chantierId ? [p.chantierId] : [] };
  const chs = await DB.all('chantiers');
  const html = `
    <div class="form-card">
      ${fld('Société / entreprise', inp('societe', k.societe, 'text', 'placeholder="Ex. : SARL Plomberie Durand"'))}
      ${fld('Nom du contact', inp('nom', k.nom, 'text', 'placeholder="Prénom Nom"'))}
      ${fld('Rôle / lot', sel('role', ROLES, k.role, '—'))}
      ${fld('Téléphone', inp('tel', k.tel, 'tel'))}
      ${fld('E-mail', inp('email', k.email, 'email'))}
      ${fld('Notes', area('notes', k.notes, 'SIRET, n° de devis, horaires…', 2))}
    </div>
    ${chs.length ? `<div class="form-card"><h3>Chantiers</h3>${chs.map(c => `<label class="check"><input type="checkbox" class="chx" value="${c.id}"${(k.chantiers || []).includes(c.id) ? ' checked' : ''}> ${esc(c.nom)}</label>`).join('')}<div style="height:8px"></div></div>` : ''}
    <div class="sticky-actions">${p.id ? `<button class="btn danger" data-del style="flex:0 0 56px">${ic('trash')}</button>` : ''}<button class="btn primary" data-save>${ic('check2')} Enregistrer</button></div>`;
  return {
    title: p.id ? (k.societe || k.nom) : 'Nouveau contact', html,
    after(el) {
      $('[data-save]', el).onclick = async () => {
        const f = formData($('.form-card', el));
        if (!f.nom && !f.societe) return toast('Indiquez au moins un nom ou une société');
        Object.assign(k, f, { chantiers: $$('.chx', el).filter(x => x.checked).map(x => x.value) });
        await DB.put('contacts', k);
        toast('Contact enregistré');
        back();
      };
      const d = $('[data-del]', el);
      if (d) d.onclick = async () => { if (confirm('Supprimer ce contact ?')) { await DB.del('contacts', k.id); back(); } };
    },
  };
};

/* ---------- Tâches ---------- */
VIEWS.taches = async p => {
  const [tasks, ch] = await Promise.all([DB.all('taches'), DB.all('chantiers')]);
  const chMap = Object.fromEntries(ch.map(c => [c.id, c]));
  const f = p.f || 'todo', t = today(), tm = addDays(t, 1);
  const sortK = x => (x.echeance || '9999') + (x.heure || '');
  let groups;
  if (f === 'done') {
    groups = [['Terminées', tasks.filter(x => x.fait).sort((a, b) => (b.faitLe || '').localeCompare(a.faitLe || ''))]];
  } else {
    const todo = tasks.filter(x => !x.fait).sort((a, b) => sortK(a).localeCompare(sortK(b)));
    groups = [
      ['En retard', todo.filter(x => x.echeance && x.echeance < t)],
      ["Aujourd'hui", todo.filter(x => x.echeance === t)],
      ['Demain', todo.filter(x => x.echeance === tm)],
      ['Plus tard', todo.filter(x => x.echeance > tm)],
      ['Sans date', todo.filter(x => !x.echeance)],
    ];
  }
  const nonEmpty = groups.filter(g => g[1].length);
  const html = `
    <div class="addbar"><input type="text" id="qtask" placeholder="Ajouter une tâche rapide…" enterkeyhint="done"><button class="btn primary" data-add>${ic('plus')}</button></div>
    <div class="chips mt">${[['todo', 'À faire'], ['done', 'Terminées']].map(([k, l]) => `<button class="chip${f === k ? ' on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
    ${nonEmpty.length ? nonEmpty.map(([l, list]) => `<h2>${l} · ${list.length}</h2><div class="list">${list.map(x => taskRow(x, chMap)).join('')}</div>`).join('') :
      `<div class="empty"><div class="big">${f === 'done' ? 'Aucune tâche terminée' : 'Aucune tâche'}</div>Relances, commandes, rendez-vous, levées de réserves à vérifier…</div>`}
    ${f === 'done' && nonEmpty.length ? '<button class="btn danger block mt" data-purge>Effacer les tâches terminées</button>' : ''}`;
  return {
    title: 'Tâches', html,
    actions: [{ ic: 'plus', label: 'Nouvelle tâche', fn: async () => { if (await editTask()) refresh(); } }],
    after(el) {
      wireTasks(el);
      $$('[data-f]', el).forEach(b => b.onclick = () => setParam('f', b.dataset.f));
      const add = async () => {
        const v = $('#qtask', el).value.trim();
        if (!v) return editTask().then(ok => ok && refresh());
        await DB.put('taches', { id: uid(), titre: v, echeance: t, heure: '', chantierId: null, priorite: 'Normale', notes: '', fait: false, createdAt: new Date().toISOString() });
        toast("Ajoutée pour aujourd'hui");
        refresh();
      };
      $('[data-add]', el).onclick = add;
      $('#qtask', el).onkeydown = e => { if (e.key === 'Enter') add(); };
      const pg = $('[data-purge]', el);
      if (pg) pg.onclick = async () => { if (confirm('Effacer définitivement les tâches terminées ?')) { await DB.delMany('taches', tasks.filter(x => x.fait).map(x => x.id)); refresh(); } };
    },
  };
};

/* ---------- Plus ---------- */
VIEWS.plus = async () => {
  const items = [
    ['contacts', 'users', 'Annuaire des intervenants', 'Entreprises, MOE, bureau de contrôle, fournisseurs'],
    ['rapports', 'file', 'Tous mes rapports', 'Retrouver, ouvrir, renvoyer un PDF'],
    ['reservesAll', 'alert', 'Réserves ouvertes', 'Tous chantiers confondus'],
    ['settings', 'sliders', 'Mon profil & réglages', 'Nom, signature, options photo et PDF'],
    ['backup', 'download', 'Sauvegarde', 'Exporter / restaurer toutes vos données'],
  ];
  const html = `<div class="list">${items.map(([v, i, t, s]) => `<div class="row" data-v="${v}"><div class="ic-box">${ic(i)}</div><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${ic('chev').replace('<svg', '<svg class="chev"')}</div>`).join('')}</div>
    <p class="center muted small mt">Madjid Batiment · v1.0<br>Vos données restent sur ce téléphone. Pensez à faire une sauvegarde régulière.</p>`;
  return { title: 'Plus', html, after(el) { $$('[data-v]', el).forEach(r => r.onclick = () => go(r.dataset.v)); } };
};

VIEWS.settings = async () => {
  const s = S.settings;
  const html = `
    <div class="form-card"><h3>Mon profil</h3>
      ${fld('Nom et prénom', inp('nom', s.nom, 'text', 'placeholder="Ex. : Madjid …"'))}
      ${fld('Fonction', inp('fonction', s.fonction))}
      ${fld('Entreprise (en-tête des PDF)', inp('societe', s.societe))}
      <div class="two">${fld('Téléphone', inp('tel', s.tel, 'tel'))}${fld('E-mail', inp('email', s.email, 'email'))}</div>
    </div>
    <div class="form-card"><h3>Signature</h3>
      <div class="sig" style="margin-bottom:10px">${s.signature ? `<img src="${s.signature}" alt="Signature">` : '<span class="muted small">Pas encore de signature</span>'}</div>
      <div class="btns" style="margin-bottom:12px"><button class="btn sm" data-a="sign">${ic('sign')} ${s.signature ? 'Refaire' : 'Signer'}</button>${s.signature ? `<button class="btn sm danger" data-a="unsign">Supprimer</button>` : ''}</div>
    </div>
    <div class="form-card"><h3>Logo de l'entreprise</h3>
      <p class="small muted" style="margin:-4px 0 10px">Il apparaît en haut de chaque page des rapports PDF.</p>
      <div class="sig" style="margin-bottom:10px">${s.logo ? `<img src="${s.logo}" alt="Logo">` : '<span class="muted small">Aucun logo</span>'}</div>
      <div class="btns" style="margin-bottom:12px"><button class="btn sm" data-a="logo">${ic('image')} ${s.logo ? 'Changer le logo' : 'Choisir le logo'}</button>${s.logo ? `<button class="btn sm danger" data-a="unlogo">Supprimer</button>` : ''}</div>
    </div>
    <div class="form-card"><h3>Photos</h3>
      ${chk('stamp', s.stamp, 'Incruster date, heure et chantier sur les photos')}
      ${chk('gallery', s.gallery, 'Garder aussi une copie dans la galerie du téléphone')}
      ${chk('hq', s.hq, 'Haute définition (fichiers plus lourds)')}
      <div style="height:6px"></div>
    </div>
    <div class="form-card"><h3>Rapports & affichage</h3>
      ${fld('Photos par page (par défaut)', sel('perPage', [['1', '1 grande photo'], ['2', '2 photos'], ['4', '4 photos'], ['6', '6 photos']], String(s.perPage)))}
      ${fld('Thème', sel('theme', [['', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']], s.theme || ''))}
    </div>
    <div class="sticky-actions"><button class="btn primary" data-a="save">${ic('check2')} Enregistrer</button></div>`;
  return {
    title: 'Profil & réglages', html,
    after(el) {
      $('[data-a=save]', el).onclick = async () => {
        Object.assign(S.settings, formData(el));
        await saveSettings();
        toast('Réglages enregistrés');
        back();
      };
      $('[data-a=sign]', el).onclick = async () => {
        Object.assign(S.settings, formData(el));
        const png = await openSheet('<div id="sigHost"></div>', (h, done) => Draw.signature($('#sigHost', h)).then(done));
        if (png) { S.settings.signature = png; await saveSettings(); toast('Signature enregistrée'); refresh(); }
      };
      $('[data-a=logo]', el).onclick = async () => {
        Object.assign(S.settings, formData(el));
        const [file] = await pickFiles('image/*');
        if (!file) return;
        try { S.settings.logo = await prepareLogo(file); await saveSettings(); toast('Logo enregistré'); refresh(); }
        catch (e) { alert("Impossible de lire cette image. Essayez un fichier PNG ou JPG."); }
      };
      const ul = $('[data-a=unlogo]', el);
      if (ul) ul.onclick = async () => { S.settings.logo = ''; await saveSettings(); refresh(); };
      const u = $('[data-a=unsign]', el);
      if (u) u.onclick = async () => { S.settings.signature = ''; await saveSettings(); refresh(); };
    },
  };
};

/* ---------- Rapports ---------- */
function reportList(reps, chMap) {
  if (!reps.length) return '<div class="empty small">Aucun rapport généré pour l\'instant.</div>';
  return `<div class="list">${reps.map(r => `<div class="row" data-rep="${r.id}"><div class="ic-box">${ic((RTYPES[r.type] || {}).ic || 'file')}</div>
    <div class="grow"><div class="t">${esc(r.titre)}</div><div class="s">${chMap && chMap[r.chantierId] ? esc(chMap[r.chantierId].nom) + ' · ' : ''}${fmtDate(r.createdAt.slice(0, 10))} ${r.createdAt.slice(11, 16)}${r.pages ? ` · ${r.pages} p.` : ''}</div></div>
    <button class="top-btn" style="color:var(--accent-ink)" data-open="${r.id}" aria-label="Ouvrir">${ic('open')}</button>
    <button class="top-btn" style="color:var(--accent-ink)" data-share="${r.id}" aria-label="Partager">${ic('share')}</button></div>`).join('')}</div>`;
}
function wireReports(el) {
  $$('[data-open]', el).forEach(b => b.onclick = async e => { e.stopPropagation(); const r = await DB.get('rapports', b.dataset.open); openFile(r.uri); });
  $$('[data-share]', el).forEach(b => b.onclick = async e => { e.stopPropagation(); const r = await DB.get('rapports', b.dataset.share); shareFile(r.uri, r.titre); });
  $$('[data-rep]', el).forEach(b => b.onclick = async () => {
    const r = await DB.get('rapports', b.dataset.rep);
    const act = await openSheet(`<div class="sheet-title">${esc(r.titre)}</div><p class="small muted" style="margin:-6px 2px 12px">${esc(r.filename)}<br>${esc(r.where || '')}</p>
      <div class="list"><div class="row" data-x="open"><div class="ic-box">${ic('open')}</div><div class="grow t">Ouvrir</div></div>
      <div class="row" data-x="share"><div class="ic-box">${ic('share')}</div><div class="grow t">Envoyer (mail, WhatsApp…)</div></div>
      <div class="row" data-x="del"><div class="ic-box" style="color:var(--bad);background:var(--bad-soft)">${ic('trash')}</div><div class="grow t">Retirer de l'historique</div></div></div>`,
      (s, done) => $$('[data-x]', s).forEach(x => x.onclick = () => done(x.dataset.x)));
    if (act === 'open') openFile(r.uri);
    else if (act === 'share') shareFile(r.uri, r.titre);
    else if (act === 'del') {
      await DB.del('rapports', r.id);
      if (r.uri && r.uri.startsWith('pdf:')) await DB.del('pdfdata', r.uri);
      const FS = plug('Filesystem');
      if (FS && r.uri && confirm('Supprimer aussi le fichier PDF du téléphone ?')) { try { await FS.deleteFile({ path: r.uri }); } catch (e) { /* déjà supprimé */ } }
      refresh();
    }
  });
}
VIEWS.rapports = async () => {
  const [reps, ch] = await Promise.all([DB.all('rapports'), DB.all('chantiers')]);
  const chMap = Object.fromEntries(ch.map(c => [c.id, c]));
  return { title: 'Mes rapports', sub: `${reps.length} PDF`, html: reportList(reps.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), chMap), after: wireReports };
};

VIEWS.rapport = async ({ chantierId, type }) => {
  const c = await DB.get('chantiers', chantierId);
  const T = RTYPES[type];
  const [photosAll, res, contactsAll, reps, jour] = await Promise.all([DB.byChantier('photos', chantierId), DB.byChantier('reserves', chantierId), DB.all('contacts'), DB.byChantier('rapports', chantierId), DB.byChantier('journal', chantierId)]);
  const photos = photosAll.sort((a, b) => b.date.localeCompare(a.date));
  const team = contactsAll.filter(k => (k.chantiers || []).includes(chantierId)).sort((a, b) => (a.societe || a.nom).localeCompare(b.societe || b.nom));
  const num = reps.filter(r => r.type === type).length + 1;
  const t = today();
  const todaySet = new Set(photos.filter(p => p.date.startsWith(t)).map(p => p.id));
  const perPage = sel('perPage', [['1', '1 grande photo par page'], ['2', '2 photos par page'], ['4', '4 photos par page'], ['6', '6 photos par page']], String(S.settings.perPage || '2'));
  const sigNote = S.settings.signature ? '' : ' <span class="small muted">(à créer dans Réglages)</span>';
  const logoNote = S.settings.logo ? '' : ' <span class="small muted">(à choisir dans Réglages)</span>';
  const todayJ = jour.find(j => j.date === t);
  let form = '';

  if (type === 'cr') {
    const actionRow = a => `<div class="drow three"><input type="text" class="a-txt" value="${esc(a.t)}" placeholder="Action"><input type="text" class="a-who" value="${esc(a.w)}" placeholder="Qui" list="who"><input type="date" class="a-when" value="${esc(a.d)}"><button type="button" class="xbtn" data-rm>${ic('x')}</button></div>`;
    form = `
      <div class="form-card">
        ${fld('Titre', inp('titre', `Compte-rendu de chantier n° ${pad(num)}`))}
        <div class="two">${fld('Date de visite', inp('date', t, 'date'))}${fld('Heure', inp('heure', new Date().toTimeString().slice(0, 5), 'time'))}</div>
        <div class="two">${fld('Météo', sel('meteo', METEO, todayJ ? todayJ.meteo : '', '—'))}${fld('Température °C', inp('temp', todayJ ? todayJ.temperature : '', 'number'))}</div>
        ${fld(`Avancement général : <b id="avv">${c.avancement || 0} %</b>`, inp('avancement', c.avancement || 0, 'range', 'min="0" max="100" step="5"'))}
      </div>
      <div class="form-card"><h3>Présents</h3>
        ${team.length ? team.map(k => `<label class="check"><input type="checkbox" class="pres" value="${k.id}"> ${esc(k.societe || k.nom)}${k.societe && k.nom ? ` <span class="muted small">(${esc(k.nom)})</span>` : ''}</label>`).join('') : '<div class="small muted" style="margin-bottom:8px">Ajoutez les intervenants dans l\'onglet Équipe du chantier pour les cocher ici.</div>'}
        ${fld('Autres présents / excusés', area('autres', '', 'Ex. : M. Martin (MOA) — excusé : bureau de contrôle', 2))}
      </div>
      <div class="form-card">
        ${fld('Observations générales', area('observations', '', "Ex. : Le gros œuvre du bâtiment A est achevé. Les cloisons R+1 démarrent lundi…"))}
        ${fld('Points par lot / remarques', area('points', '', 'Ex. : Électricité : saignées à reprendre logt 12…'))}
        ${fld('Décisions prises', area('decisions', '', '', 2))}
        ${fld('Sécurité / hygiène', area('securite', '', 'Ex. : Port du casque rappelé ; nettoyage zone stockage', 2))}
      </div>
      <div class="form-card"><h3>Actions à mener</h3>
        <datalist id="who">${team.map(k => `<option value="${esc(k.societe || k.nom)}">`).join('')}</datalist>
        <div id="acts">${actionRow({ t: '', w: '', d: '' })}</div>
        <button type="button" class="btn sm" data-a="addact" style="margin:4px 0 6px">${ic('plus')} Action</button>
        ${chk('toTasks', true, 'Ajouter aussi ces actions à mes tâches')}
      </div>
      <div class="form-card">
        ${chk('withRes', res.some(r => r.statut !== 'levée'), `Inclure les réserves ouvertes (${res.filter(r => r.statut !== 'levée').length})`)}
        <div class="two">${fld('Prochaine réunion', inp('nextDate', addDays(t, 7), 'date'))}${fld('Heure', inp('nextHeure', '', 'time'))}</div>
        ${chk('sign', !!S.settings.signature, 'Ajouter ma signature' + sigNote)}
        ${chk('logo', !!S.settings.logo, "Ajouter le logo de l'entreprise" + logoNote)}
      </div>`;
    form += `<script type="text/x-row">${actionRow({ t: '', w: '', d: '' })}</script>`;
  } else if (type === 'photo') {
    form = `<div class="form-card">
        ${fld('Titre', inp('titre', `Rapport photographique n° ${pad(num)}`))}
        ${fld('Date du rapport', inp('date', t, 'date'))}
        ${fld('Introduction / contexte', area('intro', '', 'Ex. : État des lieux avant démarrage des travaux de façade', 2))}
        ${chk('sign', !!S.settings.signature, 'Ajouter ma signature' + sigNote)}
        ${chk('logo', !!S.settings.logo, "Ajouter le logo de l'entreprise" + logoNote)}
      </div>`;
  } else if (type === 'reserves') {
    const lots = [...new Set(res.map(r => r.lot).filter(Boolean))];
    const ents = [...new Set(res.map(r => r.entreprise).filter(Boolean))];
    form = `<div class="form-card">
        ${fld('Titre', inp('titre', 'Liste des réserves'))}
        ${fld('Date', inp('date', t, 'date'))}
        ${fld('Réserves', sel('filtre', [['ouvertes', 'Ouvertes uniquement'], ['toutes', 'Toutes (ouvertes + levées)'], ['levees', 'Levées uniquement']], 'ouvertes'))}
        <div class="two">${fld('Lot', sel('lot', lots, '', 'Tous'))}${fld('Entreprise', sel('entreprise', ents, '', 'Toutes'))}</div>
        ${chk('thumbs', true, 'Miniature photo dans le tableau')}
        ${chk('annex', false, 'Annexe avec les photos en grand')}
        ${chk('sign', !!S.settings.signature, 'Ajouter ma signature' + sigNote)}
        ${chk('logo', !!S.settings.logo, "Ajouter le logo de l'entreprise" + logoNote)}
        ${fld('Commentaire', area('comment', '', 'Ex. : Merci de lever ces réserves avant le 30/11', 2))}
      </div>`;
  } else if (type === 'journal') {
    form = `<div class="form-card">
        ${fld('Titre', inp('titre', 'Journal de chantier'))}
        <div class="two">${fld('Du', inp('du', addDays(t, -6), 'date'))}${fld('Au', inp('au', t, 'date'))}</div>
        ${chk('withPhotos', true, 'Inclure les photos de la période')}
        ${chk('sign', !!S.settings.signature, 'Ajouter ma signature' + sigNote)}
        ${chk('logo', !!S.settings.logo, "Ajouter le logo de l'entreprise" + logoNote)}
        <div class="small muted" style="margin-bottom:12px">${jour.length} journal${jour.length > 1 ? 'aux' : ''} saisi${jour.length > 1 ? 's' : ''} sur ce chantier.</div>
      </div>`;
  } else if (type === 'incident') {
    form = `<div class="form-card">
        ${fld('Titre', inp('titre', `Rapport d'incident n° ${pad(num)}`))}
        <div class="two">${fld('Date', inp('date', t, 'date'))}${fld('Heure', inp('heure', new Date().toTimeString().slice(0, 5), 'time'))}</div>
        <div class="two">${fld('Nature', sel('nature', NATURES, NATURES[0]))}${fld('Gravité', sel('gravite', ['Faible', 'Moyenne', 'Grave'], 'Moyenne'))}</div>
        ${fld('Lieu précis', inp('lieu', '', 'text', 'placeholder="Bât A — R+2 — cage d\'escalier"'))}
        ${fld('Personnes / entreprises concernées', area('personnes', '', '', 2))}
        ${fld('Témoins', inp('temoins', ''))}
        ${fld('Description des faits', area('description', '', 'Que s\'est-il passé ? Dans quel ordre ?'))}
        ${fld('Causes identifiées', area('causes', '', '', 2))}
        ${fld('Mesures immédiates prises', area('mesures', '', 'Ex. : Zone balisée, secours appelés, travaux arrêtés', 2))}
        ${fld('Actions correctives / préventives', area('correctives', '', '', 2))}
        ${fld('Personnes / organismes prévenus', area('prevenus', '', "Ex. : Coordinateur SPS, MOA, assurance — le …", 2))}
        ${chk('sign', !!S.settings.signature, 'Ajouter ma signature' + sigNote)}
        ${chk('logo', !!S.settings.logo, "Ajouter le logo de l'entreprise" + logoNote)}
      </div>`;
  }

  const showPicker = type !== 'reserves' && type !== 'journal';
  const html = `${form}
    ${showPicker ? `<div class="form-card"><h3>Photos à joindre</h3>${fld('Mise en page', perPage)}<div id="picker">${pickerHtml(photos, type === 'photo' ? new Set(photos.filter(p => p.date.startsWith(photos[0] ? photos[0].date.slice(0, 10) : t)).map(p => p.id)) : todaySet)}</div><div style="height:12px"></div></div>` :
      type === 'journal' || type === 'reserves' ? `<div class="form-card">${fld('Mise en page des photos', perPage)}</div>` : ''}
    <div class="sticky-actions"><button class="btn primary" data-a="gen">${ic('file')} Générer le PDF</button></div>`;

  return {
    title: T.label, sub: c.nom, html,
    after(el) {
      const getSel = showPicker ? wirePicker($('#picker', el), () => ($('[name=date]', el) || {}).value) : () => [];
      const av = $('[name=avancement]', el);
      if (av) av.oninput = () => { $('#avv', el).textContent = av.value + ' %'; };
      const tpl = $('script[type="text/x-row"]', el);
      const wireRm = () => $$('[data-rm]', el).forEach(b => b.onclick = () => b.parentElement.remove());
      wireRm();
      const addAct = $('[data-a=addact]', el);
      if (addAct) addAct.onclick = () => { $('#acts', el).insertAdjacentHTML('beforeend', tpl.textContent); wireRm(); };
      $('[data-a=gen]', el).onclick = async () => {
        const f = formData(el);
        f.photoIds = getSel();
        f.presents = $$('.pres', el).filter(x => x.checked).map(x => team.find(k => k.id === x.value));
        f.actions = $$('#acts .drow', el).map(r => ({ t: $('.a-txt', r).value.trim(), w: $('.a-who', r).value.trim(), d: $('.a-when', r).value })).filter(a => a.t);
        try {
          busy('Création du PDF…');
          const out = await buildReport(type, c, f, { photos: photosAll, res, jour });
          const r = { id: uid(), chantierId, type, titre: f.titre || T.label, createdAt: nowLocal() + ':00', filename: out.filename, uri: out.uri, where: out.where, pages: out.pages };
          await DB.put('rapports', r);
          if (type === 'cr') {
            if (+f.avancement !== +c.avancement) { c.avancement = +f.avancement; }
            c.updatedAt = new Date().toISOString();
            await DB.put('chantiers', c);
            if (f.toTasks) for (const a of f.actions) await DB.put('taches', { id: uid(), titre: a.t + (a.w ? ` (${a.w})` : ''), echeance: a.d, heure: '', chantierId, priorite: 'Normale', notes: `Issu de : ${f.titre}`, fait: false, createdAt: new Date().toISOString() });
            if (f.nextDate) await DB.put('taches', { id: uid(), titre: `Réunion de chantier — ${c.nom}`, echeance: f.nextDate, heure: f.nextHeure, chantierId, priorite: 'Normale', notes: '', fait: false, createdAt: new Date().toISOString() });
          }
          busy();
          const act = await openSheet(`<div class="center" style="padding:6px 0 4px"><div class="ic-box" style="width:56px;height:56px;border-radius:28px;margin:0 auto 10px;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center">${ic('check2')}</div>
            <div class="sheet-title" style="margin-bottom:4px">Rapport prêt</div><div class="small muted">${esc(out.filename)} · ${out.pages} page${out.pages > 1 ? 's' : ''}<br>Enregistré dans : ${esc(out.where)}</div></div>
            <div class="btns mt"><button class="btn" data-x="open">${ic('open')} Ouvrir</button><button class="btn primary" data-x="share">${ic('share')} Envoyer</button></div>
            <button class="btn block mt" data-x="close">Terminé</button>`,
            (s, done) => $$('[data-x]', s).forEach(x => x.onclick = () => { if (x.dataset.x === 'open') openFile(out.uri); else if (x.dataset.x === 'share') shareFile(out.uri, r.titre); else done('close'); }));
          if (act === 'close' || act === undefined) back();
        } catch (e) {
          busy();
          console.error(e);
          alert('Erreur lors de la création du PDF : ' + (e.message || e));
        }
      };
    },
  };
};

async function buildReport(type, c, f, data) {
  const P = PDFR, s = S.settings;
  const d = P.newDoc();
  const T = RTYPES[type];
  const pMap = Object.fromEntries(data.photos.map(p => [p.id, p]));
  const sel = (f.photoIds || []).map(id => pMap[id]).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date)).map((p, i) => Object.assign({}, p, { num: i + 1 }));
  const perPage = +f.perPage || 2;
  const author = [s.nom, s.fonction].filter(Boolean).join(', ');
  const baseInfo = [['Chantier', c.nom], ['Adresse', c.adresse], ["Maître d'ouvrage", c.client], ["Maître d'oeuvre", c.moe], ['Référence', c.ref]];
  const resTable = (list, thumbs) => {
    const thumbsById = {};
    const body = list.map((r, i) => {
      const ph = thumbs && r.photoIds && r.photoIds[0] && pMap[r.photoIds[0]];
      if (ph) thumbsById[i] = ph.thumb;
      return [String(r.numero), r.description + (r.notes ? '\n' + r.notes : ''), [r.lot, r.entreprise].filter(Boolean).join('\n'), r.localisation || '', r.priorite || '',
        r.statut === 'levée' ? 'Levée le ' + fmtDate(r.leveeLe) : (r.echeance ? 'Avant le ' + fmtDate(r.echeance) : 'Ouverte'), ...(thumbs ? [''] : [])];
    });
    P.table(d, ['N°', 'Description', 'Lot / Entreprise', 'Localisation', 'Gravité', 'Statut', ...(thumbs ? ['Photo'] : [])], body, {
      columnStyles: Object.assign({ 0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' }, 4: { cellWidth: 21 }, 5: { cellWidth: 24 } }, thumbs ? { 6: { cellWidth: 30, minCellHeight: 24 } } : {}),
      didParseCell: h => {
        if (h.section === 'body' && h.column.index === 5) {
          const v = String(h.cell.raw);
          if (v.startsWith('Levée')) h.cell.styles.textColor = [29, 128, 73];
          else if (list[h.row.index] && list[h.row.index].echeance && list[h.row.index].echeance < today()) h.cell.styles.textColor = [196, 55, 55];
        }
        if (h.section === 'body' && h.column.index === 4 && h.cell.raw === 'Bloquante') { h.cell.styles.textColor = [196, 55, 55]; h.cell.styles.fontStyle = 'bold'; }
      },
      didDrawCell: h => {
        if (thumbs && h.section === 'body' && h.column.index === 6 && thumbsById[h.row.index]) {
          const img = thumbsById[h.row.index];
          const pr = d.getImageProperties(img);
          const k = Math.min((h.cell.width - 2) / pr.width, (h.cell.height - 2) / pr.height);
          d.addImage(img, 'JPEG', h.cell.x + (h.cell.width - pr.width * k) / 2, h.cell.y + (h.cell.height - pr.height * k) / 2, pr.width * k, pr.height * k);
        }
      },
    });
  };

  let annexList = sel;
  if (type === 'cr') {
    P.title(d, f.titre, `Visite du ${fmtLong(f.date)}${f.heure ? ' à ' + f.heure.replace(':', 'h') : ''}`);
    P.info(d, [...baseInfo, ['Météo', [f.meteo, f.temp ? f.temp + ' °C' : ''].filter(Boolean).join(', ')], ['Rédigé par', author]]);
    if (f.presents.length || f.autres) {
      P.section(d, 'Présents');
      if (f.presents.length) P.table(d, ['Société', 'Représentant', 'Rôle / lot', 'Téléphone'], f.presents.map(k => [k.societe || '', k.nom || '', k.role || '', k.tel || '']));
      P.para(d, f.autres);
    }
    P.section(d, 'Avancement général');
    P.progress(d, +f.avancement || 0);
    if (c.finPrevue) {
      const j = daysBetween(f.date, c.finPrevue);
      P.para(d, `Fin des travaux prévue le ${fmtDate(c.finPrevue)} (${j >= 0 ? `dans ${j} jours` : `dépassée de ${-j} jours`}).`, { color: [95, 107, 122], size: 9.5 });
    }
    const intemp = data.jour.filter(j => j.intemperie).length;
    if (intemp) P.para(d, `Jours d'intempéries enregistrés depuis le début du chantier : ${intemp}.`, { color: [95, 107, 122], size: 9.5 });
    if (f.observations) { P.section(d, 'Observations générales'); P.para(d, f.observations); }
    if (f.points) { P.section(d, 'Points par lot'); P.para(d, f.points); }
    if (f.decisions) { P.section(d, 'Décisions prises'); P.para(d, f.decisions); }
    if (f.securite) { P.section(d, 'Sécurité / hygiène'); P.para(d, f.securite); }
    if (f.actions.length) {
      P.section(d, 'Actions à mener');
      P.table(d, ['N°', 'Action', 'Responsable', 'Échéance'], f.actions.map((a, i) => [String(i + 1), a.t, a.w, fmtDate(a.d)]), { columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 3: { cellWidth: 26 } } });
    }
    if (f.withRes) {
      const open = data.res.filter(r => r.statut !== 'levée').sort((a, b) => a.numero - b.numero);
      if (open.length) { P.section(d, `Réserves en cours (${open.length})`); resTable(open, false); }
    }
    if (f.nextDate) { P.section(d, 'Prochaine réunion'); P.para(d, `${fmtLong(f.nextDate)}${f.nextHeure ? ' à ' + f.nextHeure.replace(':', 'h') : ''}, sur site.`, { bold: true }); }
    if (sel.length) P.para(d, `${sel.length} photo${sel.length > 1 ? 's' : ''} en annexe.`, { color: [95, 107, 122], size: 9 });
    P.para(d, 'Sauf observation écrite dans un délai de 8 jours, le présent compte-rendu est réputé accepté par les parties.', { color: [95, 107, 122], size: 8.5 });
    if (f.sign) P.signature(d, s, f.date);
  } else if (type === 'photo') {
    P.title(d, f.titre, fmtLong(f.date));
    const range = sel.length ? (sel[0].date.slice(0, 10) === sel[sel.length - 1].date.slice(0, 10) ? fmtDate(sel[0].date) : `du ${fmtDate(sel[0].date)} au ${fmtDate(sel[sel.length - 1].date)}`) : '';
    P.info(d, [...baseInfo, ['Prises de vue', range], ['Nombre de photos', String(sel.length)], ['Établi par', author]]);
    if (f.intro) { P.section(d, 'Contexte'); P.para(d, f.intro); }
    if (sel.length) {
      P.section(d, 'Index des photos');
      P.table(d, ['N°', 'Légende', 'Lot', 'Zone', 'Date'], sel.map(p => [String(p.num), p.legende || '', p.lot || '', p.zone || '', fmtDate(p.date) + ' ' + p.date.slice(11, 16)]), { columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 4: { cellWidth: 28 } } });
    }
    if (f.sign) P.signature(d, s, f.date);
  } else if (type === 'reserves') {
    let list = data.res.slice().sort((a, b) => a.numero - b.numero);
    if (f.filtre === 'ouvertes') list = list.filter(r => r.statut !== 'levée');
    if (f.filtre === 'levees') list = list.filter(r => r.statut === 'levée');
    if (f.lot) list = list.filter(r => r.lot === f.lot);
    if (f.entreprise) list = list.filter(r => r.entreprise === f.entreprise);
    const nOpen = list.filter(r => r.statut !== 'levée').length;
    P.title(d, f.titre, `Situation au ${fmtDate(f.date)}`);
    P.info(d, [...baseInfo, ['Filtre', [{ ouvertes: 'Réserves ouvertes', toutes: 'Toutes les réserves', levees: 'Réserves levées' }[f.filtre], f.lot, f.entreprise].filter(Boolean).join(' · ')],
      ['Synthèse', `${list.length} réserve${list.length > 1 ? 's' : ''} : ${nOpen} ouverte${nOpen > 1 ? 's' : ''}, ${list.length - nOpen} levée${list.length - nOpen > 1 ? 's' : ''}`], ['Établi par', author]]);
    if (f.comment) P.para(d, f.comment, { bold: true });
    if (list.length) resTable(list, f.thumbs); else P.para(d, 'Aucune réserve ne correspond à ce filtre.');
    if (f.sign) P.signature(d, s, f.date);
    annexList = [];
    if (f.annex) {
      let n = 0;
      for (const r of list) for (const id of r.photoIds || []) if (pMap[id]) annexList.push(Object.assign({}, pMap[id], { num: ++n, legende: `Réserve n° ${r.numero} — ${r.description}` }));
    }
  } else if (type === 'journal') {
    const list = data.jour.filter(j => j.date >= f.du && j.date <= f.au).sort((a, b) => a.date.localeCompare(b.date));
    P.title(d, f.titre, `Du ${fmtDate(f.du)} au ${fmtDate(f.au)}`);
    const intemp = list.filter(j => j.intemperie).length;
    P.info(d, [...baseInfo, ['Jours renseignés', String(list.length)], ['Intempéries', intemp ? `${intemp} jour${intemp > 1 ? 's' : ''}` : 'Aucune'], ['Établi par', author]]);
    if (!list.length) P.para(d, 'Aucun journal saisi sur cette période.');
    for (const j of list) {
      P.section(d, fmtLong(j.date) + (j.intemperie ? '  —  INTEMPÉRIE' : ''));
      const eff = (j.effectifs || []).filter(e => e.entreprise || e.nb);
      const tot = eff.reduce((n, e) => n + (+e.nb || 0), 0);
      P.para(d, [`Météo : ${j.meteo || 'non renseignée'}${j.temperature ? ', ' + j.temperature + ' °C' : ''}`, tot ? `Effectif total : ${tot} personne${tot > 1 ? 's' : ''}` : ''].filter(Boolean).join('    ·    '), { bold: true, size: 9.5, after: 2 });
      if (eff.length) P.table(d, ['Entreprise', 'Effectif'], eff.map(e => [e.entreprise, String(e.nb || '')]), { columnStyles: { 1: { cellWidth: 22, halign: 'center' } }, tableWidth: 110 });
      for (const [k, l] of [['travaux', 'Travaux réalisés'], ['livraisons', 'Livraisons / matériel'], ['visites', 'Visites / réunions'], ['incidents', 'Incidents / sécurité'], ['observations', 'Observations']]) {
        if (j[k]) { P.para(d, l, { bold: true, size: 9.5, after: 1 }); P.para(d, j[k], { size: 9.5, after: 3 }); }
      }
    }
    if (f.sign) P.signature(d, s, f.au);
    annexList = f.withPhotos ? data.photos.filter(p => p.date.slice(0, 10) >= f.du && p.date.slice(0, 10) <= f.au).sort((a, b) => a.date.localeCompare(b.date)).map((p, i) => Object.assign({}, p, { num: i + 1 })) : [];
  } else if (type === 'incident') {
    P.title(d, f.titre, `${f.nature} — ${fmtLong(f.date)}${f.heure ? ' à ' + f.heure.replace(':', 'h') : ''}`);
    P.info(d, [...baseInfo, ['Nature', f.nature], ['Gravité', f.gravite], ['Lieu', f.lieu], ['Date / heure', fmtDate(f.date) + (f.heure ? ' à ' + f.heure : '')], ['Témoins', f.temoins], ['Établi par', author]]);
    for (const [k, l] of [['personnes', 'Personnes / entreprises concernées'], ['description', 'Description des faits'], ['causes', 'Causes identifiées'], ['mesures', 'Mesures immédiates'], ['correctives', 'Actions correctives et préventives'], ['prevenus', 'Personnes et organismes prévenus']]) {
      if (f[k]) { P.section(d, l); P.para(d, f[k]); }
    }
    if (f.sign) P.signature(d, s, f.date);
  }

  if (annexList.length) await P.photos(d, annexList, perPage, photoData, type === 'reserves' ? 'Photos des réserves' : type === 'cr' ? 'Annexe photographique' : 'Reportage photographique');
  P.decorate(d, T.label, c.nom, s, f.logo ? s.logo : '');
  const pages = d.getNumberOfPages();
  const stamp = nowLocal().replace('T', '_').replace(':', 'h');
  const prefix = { cr: 'CR', photo: 'Photos', reserves: 'Reserves', journal: 'Journal', incident: 'Incident' }[type];
  const filename = `${prefix}_${safeName(c.nom)}_${stamp}.pdf`;
  const saved = await savePdf(d, 'Rapports/' + safeName(c.nom), filename);
  return Object.assign({ filename, pages }, saved);
}

/* ---------- Sauvegarde ---------- */
VIEWS.backup = async () => {
  const counts = {};
  for (const s of ['chantiers', 'photos', 'reserves', 'journal', 'taches', 'contacts', 'rapports']) counts[s] = (await DB.all(s)).length;
  let size = '';
  try { const e = await navigator.storage.estimate(); size = `${(e.usage / 1048576).toFixed(0)} Mo utilisés`; } catch (e) { /* non disponible */ }
  const html = `
    <div class="card"><dl class="kv">
      <dt>Chantiers</dt><dd>${counts.chantiers}</dd><dt>Photos</dt><dd>${counts.photos}</dd><dt>Réserves</dt><dd>${counts.reserves}</dd>
      <dt>Journaux</dt><dd>${counts.journal}</dd><dt>Tâches</dt><dd>${counts.taches}</dd><dt>Contacts</dt><dd>${counts.contacts}</dd>${size ? `<dt>Stockage</dt><dd>${size}</dd>` : ''}
    </dl></div>
    <h2>Exporter</h2>
    <div class="card">
      <p class="small muted" style="margin-top:0">Crée un fichier de sauvegarde (Documents › Madjid Batiment › Sauvegardes) que vous pouvez envoyer sur votre Drive ou par mail.</p>
      ${chk('withPhotos', true, 'Inclure les photos (fichier plus lourd)')}
      <button class="btn primary block mt" data-a="export">${ic('download')} Créer la sauvegarde</button>
    </div>
    <h2>Restaurer</h2>
    <div class="card">
      <p class="small muted" style="margin-top:0">Remplace TOUTES les données actuelles par celles d'un fichier de sauvegarde (.json).</p>
      <button class="btn danger block" data-a="import">Restaurer une sauvegarde</button>
    </div>`;
  return {
    title: 'Sauvegarde', html,
    after(el) {
      $('[data-a=export]', el).onclick = async () => {
        const withPhotos = $('[name=withPhotos]', el).checked;
        busy('Préparation de la sauvegarde…');
        try {
          const dump = { app: 'madjid-batiment', version: 1, date: new Date().toISOString(), data: {} };
          for (const s of DB.STORES) {
            if (!withPhotos && s === 'photodata') continue;
            dump.data[s] = await DB.all(s);
          }
          const json = JSON.stringify(dump);
          const name = `sauvegarde_${nowLocal().replace('T', '_').replace(':', 'h')}.json`;
          if (!isNative) {
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
            busy(); return;
          }
          const out = await writeFile('Sauvegardes/' + name, json, 'utf8');
          busy();
          toast('Sauvegarde créée');
          shareFile(out.uri, 'Sauvegarde Madjid Batiment');
        } catch (e) { busy(); alert('Erreur : ' + (e.message || e)); }
      };
      $('[data-a=import]', el).onclick = async () => {
        const [file] = await pickFiles('application/json,.json,*/*');
        if (!file) return;
        busy('Lecture du fichier…');
        try {
          const dump = JSON.parse(await file.text());
          busy();
          if (dump.app !== 'madjid-batiment' || !dump.data) return alert("Ce fichier n'est pas une sauvegarde Madjid Batiment.");
          if (!confirm(`Restaurer la sauvegarde du ${fmtDate(dump.date.slice(0, 10))} ? Toutes les données actuelles seront remplacées.`)) return;
          busy('Restauration…');
          const keepPhotos = !dump.data.photodata;
          let rejected = 0;
          const clean = {};
          for (const s of DB.STORES) {
            const list = Array.isArray(dump.data[s]) ? dump.data[s] : [];
            clean[s] = list.map(sanitizeRecord).filter(Boolean);
            rejected += list.length - clean[s].length;
          }
          for (const s of DB.STORES) {
            if (keepPhotos && s === 'photodata') continue;
            await DB.clear(s);
            if (clean[s].length) await DB.putMany(s, clean[s]);
          }
          if (rejected) alert(`${rejected} élément(s) invalide(s) ont été ignorés.`);
          S.settings = Object.assign({}, DEFAULT_SETTINGS, (await DB.get('kv', 'settings')) || {});
          applyTheme();
          busy();
          toast('Données restaurées');
          root('home');
        } catch (e) { busy(); alert('Fichier illisible : ' + (e.message || e)); }
      };
    },
  };
};

// Contrôle d'une sauvegarde avant restauration : un fichier modifié ou piégé
// ne doit pas pouvoir glisser du code dans l'application.
const SAFE_ID = /^[A-Za-z0-9:_.-]{1,80}$/;
const SAFE_IMG = /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/;
const IMG_KEYS = ['thumb', 'data', 'signature', 'logo'];
const NUM_KEYS = ['numero', 'avancement', 'pages', 'num'];
const ID_KEYS = ['chantierId'];
const ID_LISTS = ['photoIds', 'chantiers'];
function sanitizeRecord(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r) || typeof r.id !== 'string' || !SAFE_ID.test(r.id)) return null;
  const o = JSON.parse(JSON.stringify(r)); // copie sans prototype ni fonctions
  for (const k of IMG_KEYS) if (k in o && o[k] !== '' && !(typeof o[k] === 'string' && SAFE_IMG.test(o[k]))) o[k] = '';
  for (const k of NUM_KEYS) if (k in o && o[k] !== '' && o[k] != null) { const n = Number(o[k]); o[k] = Number.isFinite(n) ? n : ''; }
  for (const k of ID_KEYS) if (k in o && o[k] !== '' && o[k] != null && !(typeof o[k] === 'string' && SAFE_ID.test(o[k]))) return null;
  for (const k of ID_LISTS) if (k in o) o[k] = Array.isArray(o[k]) ? o[k].filter(x => typeof x === 'string' && SAFE_ID.test(x)) : [];
  return o;
}

/* ---------- Démarrage ---------- */
(async function init() {
  $$('[data-ic]').forEach(s => { s.innerHTML = ic(s.dataset.ic); });
  try {
    S.settings = Object.assign({}, DEFAULT_SETTINGS, (await DB.get('kv', 'settings')) || {});
  } catch (e) {
    S.settings = Object.assign({}, DEFAULT_SETTINGS);
  }
  applyTheme();
  $$('#tabs [data-tab]').forEach(b => b.onclick = () => {
    closeSheet();
    if (b.dataset.tab === 'photo') return takeAndOpen(S.stack.length && S.stack[S.stack.length - 1].name === 'chantier' ? S.stack[S.stack.length - 1].params.id : null);
    root(b.dataset.tab);
  });
  $('#backBtn').onclick = back;
  $('#sheet .sheet-bg').onclick = () => closeSheet();

  const App = plug('App');
  if (App) App.addListener('backButton', () => {
    if (Draw.onBack) return Draw.onBack();
    if (!$('#sheet').hidden) return closeSheet();
    if (!$('#busy').hidden) return;
    if (S.stack.length > 1) return back();
    if (S.stack[0].name !== 'home') return root('home');
    if (App.minimizeApp) App.minimizeApp(); else App.exitApp();
  });

  root('home');

  if (!S.settings.nom) {
    const name = await openSheet(`<div class="sheet-title">Bienvenue 👷</div>
      <p class="small muted" style="margin:-6px 2px 12px">Votre nom apparaîtra sur vos comptes-rendus et rapports PDF.</p>
      ${fld('Votre nom et prénom', inp('nom', '', 'text', 'autocomplete="name"'))}
      ${fld('Fonction', inp('fonction', 'Conducteur de travaux'))}
      <button class="btn primary block" data-ok>C'est parti</button>`,
      (el, done) => { $('[data-ok]', el).onclick = () => done(formData(el)); });
    if (name && name.nom) { Object.assign(S.settings, name); await saveSettings(); refresh(); }
  }
})();
