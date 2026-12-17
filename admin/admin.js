import { getStore, isSupabase, imgHTML, processImage, uploadVideo, youtubeId, uuid } from '/assets/js/store.js';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtAgo = d => { if (!d) return ''; const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; if (s < 604800) return Math.floor(s / 86400) + 'd ago'; return fmtDate(d); };
const inr = n => n == null || n === '' ? '—' : '₹' + Number(n).toLocaleString('en-IN');
const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);
const today = () => new Date().toISOString().slice(0, 10);
const debounce = (f, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const I = {
  dash: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  leads: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg>',
  photo: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
  story: '<svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',
  film: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
  hero: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 21h12M9 3h6"/></svg>',
  page: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 16h16"/></svg>',
  mk: '<svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 001 1h3l6 4V6L7 10H4a1 1 0 00-1 1z"/><path d="M17 8a5 5 0 010 8M19.5 5.5a9 9 0 010 13"/></svg>',
  cog: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v12M7 11l5 5 5-5M5 20h14"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1.1z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1-1.2 2 .8c-.3 1.3-1.4 2-2.6 1.8A7 7 0 018.3 10c-.2-1.2.5-2.3 1.8-2.6l.8 2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  board: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/></svg>',
  table: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
};
const STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['meeting', 'Meeting'], ['quoted', 'Quoted'], ['booked', 'Booked'], ['lost', 'Lost']];
const STATUS_LABEL = Object.fromEntries(STATUSES);
const PCATS = [['wedding', 'Wedding'], ['prewedding', 'Pre-wedding'], ['portraits', 'Portraits'], ['ceremony', 'Ceremony'], ['celebrations', 'Celebrations']];
const pill = s => `<span class="pill st-${esc(s)}">${esc(STATUS_LABEL[s] || s)}</span>`;
const thumb = o => o ? ((o.set && (o.set['600'] || o.set['800'] || Object.values(o.set)[0])) || o.src) : '';

let store, session, cache = {};

/* ================= toasts / modal / drawer ================= */
function toast(msg, err) { const t = el(`<div class="toast${err ? ' err' : ''}">${esc(msg)}</div>`); $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200); }
const fail = e => { console.error(e); toast(e.message || String(e), true); };

function modal(html, { big } = {}) {
  const m = $('#modal'), card = $('.modal-card', m);
  card.className = 'modal-card' + (big ? ' big' : ''); card.innerHTML = html; m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
  return new Promise(res => {
    const close = v => { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); m.onclick = null; document.removeEventListener('keydown', key); res(v); };
    const key = e => { if (e.key === 'Escape') close(null); };
    document.addEventListener('keydown', key);
    m.onclick = e => { if (e.target === m) close(null); const b = e.target.closest('[data-v]'); if (b) close(b.dataset.v === 'collect' ? card : b.dataset.v); };
  });
}
const confirmBox = async (title, text, ok = 'Delete') => (await modal(`<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="acts"><button class="btn" data-v="">Cancel</button><button class="btn pri" data-v="ok">${esc(ok)}</button></div>`)) === 'ok';

let backdrop;
function drawer({ title, body, onSave, onDelete, wide, saveLabel = 'Save' }) {
  const d = $('#drawer');
  if (!backdrop) { backdrop = el('<div class="backdrop"></div>'); document.body.appendChild(backdrop); }
  $('#drawer-title').textContent = title; const b = $('.drawer-body', d); b.innerHTML = ''; b.appendChild(typeof body === 'string' ? el(`<div>${body}</div>`) : body); b.scrollTop = 0;
  d.classList.toggle('wide', !!wide);
  const del = $('[data-delete]', d), save = $('[data-save]', d); del.hidden = !onDelete; save.hidden = !onSave; save.textContent = saveLabel;
  const close = () => { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); backdrop.classList.remove('on'); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape' && !$('#modal').classList.contains('open')) close(); };
  document.addEventListener('keydown', key);
  $$('[data-close]', d).forEach(x => x.onclick = close); backdrop.onclick = close;
  save.onclick = async () => { save.disabled = true; try { if (await onSave(b) !== false) close(); } catch (e) { fail(e); } finally { save.disabled = false; } };
  del.onclick = async () => { if (await confirmBox('Delete this item?', 'This cannot be undone.')) { try { await onDelete(); close(); } catch (e) { fail(e); } } };
  requestAnimationFrame(() => { d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); backdrop.classList.add('on'); setTimeout(() => { const f = $('input,select,textarea', b); f && window.innerWidth > 860 && f.focus(); }, 380); });
  return { close, body: b };
}

/* form values: [name] inputs; checkbox → bool, data-multi → array */
function vals(root) {
  const o = {};
  $$('[name]', root).forEach(i => {
    const k = i.name;
    if (i.type === 'checkbox') { if (i.dataset.multi != null) { o[k] = o[k] || []; if (i.checked) o[k].push(i.value); } else o[k] = i.checked; }
    else if (i.type === 'number') o[k] = i.value === '' ? null : Number(i.value);
    else if (i.type === 'date') o[k] = i.value || null;
    else o[k] = i.value.trim();
  });
  return o;
}
const field = (label, name, value = '', { type = 'text', help = '', ph = '', max, rows, attrs = '' } = {}) => {
  const cnt = max ? `<span class="count" data-count="${max}">${String(value || '').length}/${max}</span>` : '';
  const input = rows ? `<textarea name="${name}" rows="${rows}" placeholder="${esc(ph)}" ${attrs}>${esc(value)}</textarea>`
    : `<input type="${type}" name="${name}" value="${esc(value ?? '')}" placeholder="${esc(ph)}" ${attrs}>`;
  return `<label class="f"><span>${esc(label)}${cnt}</span>${input}${help ? `<p class="help">${help}</p>` : ''}</label>`;
};
const toggle = (label, name, on) => `<label class="switch"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
const select = (label, name, value, opts) => `<label class="f"><span>${esc(label)}</span><select name="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const catChecks = (name, sel = [], cats = PCATS) => `<div class="checks">${cats.map(([v, t]) => `<label class="chk"><input type="checkbox" data-multi name="${name}" value="${v}" ${sel.includes(v) ? 'checked' : ''}>${t}</label>`).join('')}</div>`;
function liveCounts(root) { $$('[data-count]', root).forEach(c => { const inp = c.closest('.f').querySelector('input,textarea'); const max = +c.dataset.count; const u = () => { c.textContent = inp.value.length + '/' + max; c.classList.toggle('over', inp.value.length > max); }; inp.addEventListener('input', u); u(); }); }

/* ================= uploads ================= */
function dropzone({ accept = 'image/*', multiple = true, label = 'Drop photos here or click to upload', hint = 'JPG, PNG or WebP — resized to sharp WebP automatically', onFiles }) {
  const z = el(`<div class="drop" tabindex="0" role="button"><b>${esc(label)}</b><small>${esc(hint)}</small><input type="file" accept="${accept}" ${multiple ? 'multiple' : ''} hidden><div class="progress"></div></div>`);
  const inp = $('input', z);
  z.onclick = e => { if (!e.target.closest('.progress')) inp.click(); };
  z.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } };
  inp.onchange = () => { onFiles([...inp.files], z); inp.value = ''; };
  z.ondragover = e => { e.preventDefault(); z.classList.add('over'); };
  z.ondragleave = () => z.classList.remove('over');
  z.ondrop = e => { e.preventDefault(); z.classList.remove('over'); onFiles([...e.dataTransfer.files].filter(f => accept === '*' || f.type.match(accept.replace('*', '.*').replace(',', '|'))), z); };
  return z;
}
function progressRow(zone, name) {
  const r = el(`<div class="prog"><span>${esc(name)}</span><div class="bar"><i></i></div></div>`); $('.progress', zone).appendChild(r);
  return { set: p => $('i', r).style.width = Math.round(p * 100) + '%', done: () => setTimeout(() => r.remove(), 900) };
}
async function uploadImages(files, zone, widths) {
  const out = [];
  for (const f of files) {
    if (!f.type.startsWith('image/')) { toast(f.name + ' is not an image', true); continue; }
    const p = progressRow(zone, f.name);
    try { out.push({ image: await processImage(store, f, { widths, onProgress: p.set }), name: f.name }); } catch (e) { fail(e); }
    p.done();
  }
  return out;
}

/* image field: preview + upload/pick/remove; value on el._value */
function imageField(label, value, { widths, video = false, help = '' } = {}) {
  const w = el(`<div class="f"><span>${esc(label)}</span><div class="imgfield"><div class="thumb"></div><div><div class="acts"><button type="button" class="btn sm" data-up>Upload</button>${video ? '' : '<button type="button" class="btn sm" data-pick>From library</button>'}<button type="button" class="btn sm ghost danger" data-rm>Remove</button></div><p class="help">${help}</p><div class="progress"></div></div></div><input type="file" accept="${video ? 'video/mp4,video/webm' : 'image/*'}" hidden></div>`);
  const th = $('.thumb', w), inp = $('input[type=file]', w);
  const paint = () => { const v = w._value; th.innerHTML = !v ? 'No file' : video ? `<video src="${esc(v)}" muted playsinline loop autoplay></video>` : `<img src="${esc(thumb(v))}" alt="">`; };
  w._value = value || null; paint();
  $('[data-up]', w).onclick = () => inp.click();
  $('[data-rm]', w).onclick = () => { w._value = null; paint(); };
  const pk = $('[data-pick]', w); if (pk) pk.onclick = async () => { const m = await pickMedia(false); if (m && m[0]) { w._value = m[0].image; paint(); } };
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; const p = progressRow(w, f.name);
    try { w._value = video ? await uploadVideo(store, f, { onProgress: p.set }) : await processImage(store, f, { widths, onProgress: p.set }); paint(); } catch (e) { fail(e); }
    p.done(); inp.value = '';
  };
  return w;
}
async function pickMedia(multiple = true) {
  const media = await store.list('media');
  const card = await modal(`<h3>Choose from library</h3><p class="muted">${media.length} photos in your portfolio library.</p><div class="pick-grid">${media.map(m => `<label><input type="checkbox" value="${m.id}"><img src="${esc(thumb(m.image))}" alt="${esc(m.alt)}" loading="lazy"></label>`).join('')}</div><div class="acts"><button class="btn" data-v="">Cancel</button><button class="btn pri" data-v="collect">Add selected</button></div>`, { big: true });
  if (!card || typeof card === 'string') return null;
  const ids = $$('input:checked', card).map(i => i.value); return media.filter(m => ids.includes(m.id)).slice(0, multiple ? 999 : 1);
}

/* drag-to-reorder for a container's [data-id] children; handle optional */
function sortable(container, onEnd) {
  let dragEl = null;
  $$('[data-id]', container).forEach(it => {
    it.draggable = true;
    it.addEventListener('dragstart', e => { dragEl = it; it.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', it.dataset.id); });
    it.addEventListener('dragend', () => { it.classList.remove('drag'); dragEl = null; onEnd($$('[data-id]', container).map(x => x.dataset.id)); });
    it.addEventListener('dragover', e => { e.preventDefault(); if (!dragEl || dragEl === it) return; const r = it.getBoundingClientRect(); const after = (e.clientX - r.left) / r.width > .5 || (e.clientY - r.top) / r.height > .66; it.parentNode.insertBefore(dragEl, after ? it.nextSibling : it); });
  });
  container.addEventListener('click', e => {
    const b = e.target.closest('[data-move]'); if (!b) return; e.stopPropagation();
    const it = b.closest('[data-id]'); const sib = b.dataset.move === 'up' ? it.previousElementSibling : it.nextElementSibling;
    if (!sib) return; b.dataset.move === 'up' ? container.insertBefore(it, sib) : container.insertBefore(sib, it);
    onEnd($$('[data-id]', container).map(x => x.dataset.id));
  });
}
const moveBtns = `<div class="mv"><button type="button" data-move="up" aria-label="Move earlier">${I.up}</button><button type="button" data-move="down" aria-label="Move later">${I.down}</button></div>`;

function download(name, text, type = 'text/plain') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch (e) { toast('Copy failed — select and copy manually', true); } }

/* ================= router ================= */
const ROUTES = [
  ['dashboard', 'Dashboard', I.dash, viewDashboard, 'Studio'],
  ['leads', 'Enquiries', I.leads, viewLeads],
  ['home', 'Home', I.hero, viewPage, 'Website pages'],
  ['about', 'About Us', I.story, viewPage],
  ['portfolio', 'Portfolio', I.photo, viewPage],
  ['films', 'Films', I.film, viewPage],
  ['clients', 'Clients', I.story, viewPage],
  ['contact', 'Contact Us', I.mail, viewPage],
  ['global', 'Header & Footer', I.page, viewPage],
  ['marketing', 'Marketing', I.mk, viewMarketing, 'Growth'],
  ['settings', 'Settings', I.cog, viewSettings],
];
const ALIASES = { stories: 'clients/stories', hero: 'home/hero', pages: 'global' };
function renderNav(newCount) {
  let g = '';
  $('#nav').innerHTML = ROUTES.map(([k, t, ic, , grp]) => {
    const h = grp && grp !== g ? `<div class="grp">${grp}</div>` : ''; if (grp) g = grp;
    return `${h}<a href="#/${k}" data-k="${k}">${ic}<span>${t}</span>${k === 'leads' && newCount ? `<span class="badge">${newCount}</span>` : ''}</a>`;
  }).join('');
  markNav();
}
function markNav() { const k = (location.hash.slice(2) || 'dashboard').split('/')[0]; $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === k)); }
async function route() {
  const [k, arg] = (location.hash.slice(2) || 'dashboard').split('/');
  if (ALIASES[k]) { location.replace('#/' + ALIASES[k]); return; }
  const r = ROUTES.find(x => x[0] === k) || ROUTES[0];
  $('#page-title').textContent = r[1]; document.title = r[1] + ' · MPF Studio Admin'; markNav();
  document.body.classList.remove('nav-open');
  const v = $('#view'); v.innerHTML = '<div class="empty">Loading…</div>'; v.style.animation = 'none'; void v.offsetWidth; v.style.animation = '';
  try { await r[3](v, arg); } catch (e) { v.innerHTML = `<div class="card empty"><b>Something went wrong</b>${esc(e.message)}</div>`; fail(e); }
  v.focus({ preventScroll: true }); window.scrollTo(0, 0);
}
async function refreshBadge() { try { const leads = await store.list('leads'); cache.leads = leads; renderNav(leads.filter(l => l.status === 'new').length); } catch (e) { renderNav(0); } }

/* ================= DASHBOARD ================= */
function barChart(data, { h = 200 } = {}) {
  const W = 560, pad = { l: 30, r: 8, t: 12, b: 26 }, iw = W - pad.l - pad.r, ih = h - pad.t - pad.b;
  const max = Math.max(4, ...data.map(d => d.v)), step = Math.ceil(max / 4), top = step * 4, bw = Math.min(46, iw / data.length * .56);
  const x = i => pad.l + (i + .5) * iw / data.length, y = v => pad.t + ih - v / top * ih;
  const grid = [0, 1, 2, 3, 4].map(i => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(i * step)}" y2="${y(i * step)}"/>`).join('');
  const yl = [0, 2, 4].map(i => `<text x="${pad.l - 8}" y="${y(i * step) + 4}" text-anchor="end">${i * step}</text>`).join('');
  const bars = data.map((d, i) => { if (!d.v) return ''; const bh = Math.max(d.v ? 3 : 0, ih - (y(d.v) - pad.t)); const yy = pad.t + ih - bh; return `<path class="barp" data-i="${i}" d="M${x(i) - bw / 2},${pad.t + ih} V${yy + 4} q0,-4 4,-4 h${bw - 8} q4,0 4,4 V${pad.t + ih} z"/>`; }).join('');
  const hits = data.map((d, i) => `<rect class="hit" x="${x(i) - iw / data.length / 2}" y="${pad.t}" width="${iw / data.length}" height="${ih}" data-i="${i}"/>`).join('');
  const xl = data.map((d, i) => `<text x="${x(i)}" y="${h - 8}" text-anchor="middle">${esc(d.k)}</text>`).join('');
  const w = el(`<div class="chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(data.map(d => d.k + ': ' + d.v).join(', '))}"><g class="grid">${grid}</g><g class="axis">${yl}${xl}</g>${bars}${hits}</svg><div class="tip"></div></div>`);
  const tip = $('.tip', w), svg = $('svg', w);
  $$('.hit', w).forEach(r => { r.addEventListener('pointerenter', () => { const d = data[r.dataset.i], b = svg.getBoundingClientRect(), s = b.width / W; tip.innerHTML = `<b>${d.v}</b> enquir${d.v === 1 ? 'y' : 'ies'} · ${esc(d.k)}`; tip.style.left = x(+r.dataset.i) * s + 'px'; tip.style.top = y(d.v) * s + 'px'; tip.classList.add('on'); $$('.barp', w).forEach(p => p.style.opacity = p.dataset.i == r.dataset.i ? 1 : .35); }); r.addEventListener('pointerleave', () => { tip.classList.remove('on'); $$('.barp', w).forEach(p => p.style.opacity = 1); }); });
  return w;
}
function hbars(rows) {
  const max = Math.max(1, ...rows.map(r => r.v));
  return `<div class="hbars">${rows.map(r => `<div class="hbar" title="${esc(r.k)}: ${r.v}"><span>${esc(r.k)}</span><div class="tr"><i style="width:${r.v / max * 100}%"></i></div><b>${r.v}</b></div>`).join('') || '<p class="muted">No data yet.</p>'}</div>`;
}
const srcOf = l => (l.utm && (l.utm.utm_source || l.utm.source)) || l.source || (l.referrer ? (() => { try { return new URL(l.referrer).hostname.replace('www.', ''); } catch (e) { return 'Referral'; } })() : 'Direct');

async function viewDashboard(v) {
  const leads = cache.leads = await store.list('leads');
  let needsImport = false;
  if (store.mode === 'supabase') { try { const [m, S] = await Promise.all([store.list('media'), store.settings()]); needsImport = !m.length && !S.contact; } catch (e) {} }
  const now = new Date(), month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`, wk = Date.now() - 7 * 864e5;
  const booked = leads.filter(l => l.status === 'booked'), open = leads.filter(l => !['booked', 'lost'].includes(l.status));
  const conv = leads.length ? Math.round(booked.length / leads.length * 100) : 0;
  const pipeline = leads.filter(l => ['quoted', 'booked'].includes(l.status)).reduce((s, l) => s + (+l.value || 0), 0);
  const mk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; const months = [...Array(6)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); const k = mk(d); return { k: d.toLocaleDateString('en-IN', { month: 'short' }), v: leads.filter(l => l.created_at && mk(new Date(l.created_at)) === k).length }; });
  const src = {}; leads.forEach(l => { const s = srcOf(l); src[s] = (src[s] || 0) + 1; });
  const srcRows = Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => ({ k, v: n }));
  const upcoming = leads.filter(l => l.event_date && l.event_date >= today() && ['booked', 'quoted', 'meeting'].includes(l.status)).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, 5);
  const due = open.filter(l => l.follow_up && l.follow_up <= today()).slice(0, 5);
  v.innerHTML = `${needsImport ? `<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><div class="card-b" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b style="font-family:var(--f-head);font-size:22px">Your database is empty</b><p class="help" style="margin:2px 0 0">Import the website's current photos, films, stories, FAQs, team and settings so you can start editing them here.</p></div><button class="btn pri" id="doimport">Import website content</button></div></div>` : ''}
  <div class="kpis">
    <div class="card kpi"><span>New enquiries</span><b>${leads.filter(l => l.status === 'new').length}</b><small>${leads.filter(l => new Date(l.created_at) > wk).length} in the last 7 days</small></div>
    <div class="card kpi"><span>This month</span><b>${leads.filter(l => l.created_at && mk(new Date(l.created_at)) === month).length}</b><small>${leads.length} all-time</small></div>
    <div class="card kpi"><span>Booked</span><b>${booked.length}</b><small>${conv}% conversion</small></div>
    <div class="card kpi"><span>Pipeline</span><b>${pipeline ? inr(pipeline) : '₹0'}</b><small>Quoted + booked value</small></div>
  </div>
<div class="card" style="margin-bottom:20px"><div class="card-h"><h3>Website content</h3><span class="sp"></span><span class="muted" style="font-size:13px">Live counts — exactly what each page shows</span></div><div class="card-b"><div class="wc-top"><div><p class="kicker" style="margin:0 0 8px">Items on each page</p><div id="wcov"></div></div></div><div class="wc-grid" id="wc"><p class="muted">Counting…</p></div></div></div>
  <div class="dash">
    <div class="card"><div class="card-h"><h3>Enquiries per month</h3><span class="sp"></span><a class="btn sm" href="#/leads">Open CRM</a></div><div class="card-b" id="ch"></div></div>
    <div class="card"><div class="card-h"><h3>Lead sources</h3></div><div class="card-b">${hbars(srcRows)}<p class="help">From UTM tags, referrers and manual entries. Build tagged links in <a href="#/marketing">Marketing</a>.</p></div></div>
    <div class="card"><div class="card-h"><h3>Recent enquiries</h3></div><div class="card-b"><ul class="list">${leads.slice(0, 6).map(l => `<li><div class="t"><b>${esc(l.name)}${l.partner ? ' &amp; ' + esc(l.partner) : ''}</b><small>${esc(l.event_type || 'Enquiry')} · ${fmtAgo(l.created_at)}</small></div>${pill(l.status)}<a class="btn sm" href="#/leads/${l.id}">Open</a></li>`).join('') || '<li class="muted">No enquiries yet — they appear here the moment someone submits the contact form.</li>'}</ul></div></div>
    <div class="card"><div class="card-h"><h3>Upcoming shoots</h3></div><div class="card-b"><ul class="list">${upcoming.map(l => { const d = new Date(l.event_date); return `<li><div class="date-badge"><i>${d.toLocaleDateString('en-IN', { month: 'short' })}</i><b>${d.getDate()}</b></div><div class="t"><b>${esc(l.name)}${l.partner ? ' &amp; ' + esc(l.partner) : ''}</b><small>${esc(l.event_type || '')} · ${esc(l.location || '')}</small></div>${pill(l.status)}</li>`; }).join('') || '<li class="muted">No upcoming booked dates.</li>'}</ul>
      ${due.length ? `<h4 class="section-title" style="font-size:18px;margin:18px 0 4px">Follow-ups due</h4><ul class="list">${due.map(l => `<li><div class="t"><b>${esc(l.name)}</b><small>Due ${fmtDate(l.follow_up)}</small></div><a class="btn sm" href="#/leads/${l.id}">Follow up</a></li>`).join('')}</ul>` : ''}</div></div>
  </div>`;
  $('#ch', v).appendChild(barChart(months));
  contentSummary().then(rows => { const wc = $('#wc', v); if (!wc) return; wc.innerHTML = rows.map(contentCard).join(''); const ov = $('#wcov', v); if (ov) ov.innerHTML = overviewBars(rows); requestAnimationFrame(() => wc.classList.add('in')); }).catch(fail);
  const di = $('#doimport', v); if (di) di.onclick = () => importContent(di);
}
async function importContent(btn) {
  btn.disabled = true; btn.textContent = 'Importing…';
  try {
    const seed = await (await fetch('/assets/data/seed.json')).json(); let n = 0;
    const S = await store.settings();
    for (const [k, val] of Object.entries(seed.settings)) if (!S[k]) { await store.setSetting(k, val); n++; }
    for (const t of ['hero_slides', 'media', 'films', 'stories', 'faqs', 'team']) {
      const existing = await store.list(t); if (existing.length) continue;
      for (const row of seed[t]) { const r = { ...row }; delete r.id; await store.upsert(t, r); n++; btn.textContent = `Importing… ${n}`; }
    }
    toast(`Imported ${n} items — the website now runs from your database`); route();
  } catch (e) { fail(e); btn.disabled = false; btn.textContent = 'Import website content'; }
}

/* ================= LEADS ================= */
let leadState = { q: '', status: 'all', src: 'all', view: (() => { try { return localStorage.getItem('mpf-leads-view') || 'table'; } catch (e) { return 'table'; } })() };
async function viewLeads(v, openId) {
  const leads = cache.leads = await store.list('leads');
  const sources = [...new Set(leads.map(srcOf))].sort();
  const draw = () => {
    const q = leadState.q.toLowerCase();
    const rows = leads.filter(l => (leadState.status === 'all' || l.status === leadState.status) && (leadState.src === 'all' || srcOf(l) === leadState.src) &&
      (!q || [l.name, l.partner, l.email, l.phone, l.location, l.event_type].join(' ').toLowerCase().includes(q)));
    const counts = Object.fromEntries(STATUSES.map(([s]) => [s, leads.filter(l => l.status === s).length]));
    v.innerHTML = `<div class="toolbar">
      <div class="chips"><button class="chip ${leadState.status === 'all' ? 'on' : ''}" data-st="all">All <b>${leads.length}</b></button>${STATUSES.map(([s, t]) => `<button class="chip ${leadState.status === s ? 'on' : ''}" data-st="${s}">${t} <b>${counts[s]}</b></button>`).join('')}</div>
      <span class="sp"></span>
      <select id="srcf" style="width:auto;height:38px"><option value="all">All sources</option>${sources.map(s => `<option ${leadState.src === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <div class="seg"><button data-view="table" class="${leadState.view === 'table' ? 'on' : ''}">${I.table}Table</button><button data-view="board" class="${leadState.view === 'board' ? 'on' : ''}">${I.board}Board</button></div>
      <button class="btn" id="csv">${I.dl}CSV</button><button class="btn pri" id="add">${I.plus}Add enquiry</button></div>
      <div id="lv"></div>`;
    const lv = $('#lv', v);
    if (!rows.length) lv.innerHTML = `<div class="card empty"><b>${leads.length ? 'No matches' : 'No enquiries yet'}</b>${leads.length ? 'Try a different filter or search.' : 'Enquiries from the website contact form land here automatically.'}</div>`;
    else if (leadState.view === 'table') {
      lv.innerHTML = `<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Couple</th><th>Event</th><th class="hide-m">Date</th><th>Status</th><th class="hide-m">Source</th><th class="hide-m">Follow-up</th><th class="hide-m">Received</th></tr></thead><tbody>${rows.map(l => `<tr data-open="${l.id}"><td><b>${esc(l.name)}${l.partner ? ' &amp; ' + esc(l.partner) : ''}</b><small>${l.ref ? esc(l.ref) + ' · ' : ''}${esc(l.phone || l.email || '')}</small></td><td>${esc(l.event_type || '—')}<small>${esc(l.location || '')}</small></td><td class="hide-m">${fmtDate(l.event_date)}</td><td>${pill(l.status)}</td><td class="hide-m">${esc(srcOf(l))}</td><td class="hide-m">${l.follow_up ? `<span style="color:${l.follow_up <= today() && !['booked', 'lost'].includes(l.status) ? 'var(--bad)' : 'inherit'}">${fmtDate(l.follow_up)}</span>` : '—'}</td><td class="hide-m">${fmtAgo(l.created_at)}</td></tr>`).join('')}</tbody></table></div>`;
    } else {
      lv.innerHTML = `<div class="board">${STATUSES.map(([s, t]) => `<div class="col" data-col="${s}"><h4>${t} <span>${rows.filter(l => l.status === s).length}</span></h4>${rows.filter(l => l.status === s).map(l => `<div class="lead-card" draggable="true" data-open="${l.id}" data-lead="${l.id}"><b>${esc(l.name)}${l.partner ? ' &amp; ' + esc(l.partner) : ''}</b><small>${esc(l.event_type || 'Enquiry')} · ${esc(l.location || '')}</small><div class="meta"><span>${l.event_date ? fmtDate(l.event_date) : 'Date TBC'}</span><span>${l.value ? inr(l.value) : ''}</span></div></div>`).join('')}</div>`).join('')}</div><p class="help">Drag cards between columns to update status.</p>`;
      let dragId = null;
      $$('.lead-card', lv).forEach(c => { c.ondragstart = e => { dragId = c.dataset.lead; c.classList.add('drag'); e.dataTransfer.setData('text/plain', dragId); }; c.ondragend = () => c.classList.remove('drag'); });
      $$('.col', lv).forEach(col => {
        col.ondragover = e => { e.preventDefault(); col.classList.add('over'); }; col.ondragleave = () => col.classList.remove('over');
        col.ondrop = async e => { e.preventDefault(); col.classList.remove('over'); const l = leads.find(x => x.id === dragId); if (!l || l.status === col.dataset.col) return;
          const prev = l.status; l.status = col.dataset.col; l.notes = [...(l.notes || []), { at: new Date().toISOString(), by: session.user.email, text: `Status: ${STATUS_LABEL[prev]} → ${STATUS_LABEL[l.status]}`, sys: true }];
          try { await store.upsert('leads', l); toast('Moved to ' + STATUS_LABEL[l.status]); draw(); refreshBadge(); } catch (er) { fail(er); } };
      });
    }
    $$('[data-st]', v).forEach(b => b.onclick = () => { leadState.status = b.dataset.st; draw(); });
    $$('[data-view]', v).forEach(b => b.onclick = () => { leadState.view = b.dataset.view; try { localStorage.setItem('mpf-leads-view', leadState.view); } catch (e) {} draw(); });
    $('#srcf', v).onchange = e => { leadState.src = e.target.value; draw(); };
    $$('[data-open]', v).forEach(r => r.onclick = () => openLead(leads.find(l => l.id === r.dataset.open), draw));
    $('#add', v).onclick = () => openLead({ status: 'new', notes: [], source: 'Manual' }, draw, leads);
    $('#csv', v).onclick = () => {
      const cols = ['created_at', 'name', 'partner', 'email', 'phone', 'event_type', 'event_date', 'location', 'status', 'value', 'follow_up', 'source', 'message'];
      const csv = [cols.join(',')].concat(rows.map(l => cols.map(c => `"${String(c === 'source' ? srcOf(l) : l[c] ?? '').replace(/"/g, '""')}"`).join(','))).join('\n');
      download(`mpf-enquiries-${today()}.csv`, csv, 'text/csv'); toast(`Exported ${rows.length} enquiries`);
    };
  };
  draw();
  const gs = $('#global-search'); if (gs.value && gs.value !== leadState.q) { leadState.q = gs.value; draw(); }
  if (openId) { const l = leads.find(x => x.id === openId); if (l) openLead(l, draw); }
}
function openLead(l, redraw, list) {
  const isNew = !l.id, phoneDigits = String(l.phone || '').replace(/\D/g, ''), wa = phoneDigits ? (phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits) : '';
  const hi = `Hi ${l.name || ''}, this is Million's Photography & Films. Thank you for your enquiry${l.event_date ? ' for ' + fmtDate(l.event_date) : ''}! `;
  const body = el(`<div>
    ${isNew ? '' : `<div class="quick">${wa ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(hi)}">${I.wa}WhatsApp</a>` : ''}${l.phone ? `<a class="btn sm" href="tel:${esc(l.phone)}">${I.phone}Call</a>` : ''}${l.email ? `<a class="btn sm" href="mailto:${esc(l.email)}?subject=${encodeURIComponent('Your enquiry — Million\'s Photography & Films')}&body=${encodeURIComponent(hi)}">${I.mail}Email</a>` : ''}</div>`}
    <div class="grid3">${select('Status', 'status', l.status || 'new', STATUSES)}${field('Follow-up date', 'follow_up', l.follow_up || '', { type: 'date' })}${field('Package value (₹)', 'value', l.value ?? '', { type: 'number', attrs: 'min="0" step="1000"' })}</div>
    <div class="grid2">${field('Name', 'name', l.name)}${field("Partner's name", 'partner', l.partner)}${field('Email', 'email', l.email, { type: 'email' })}${field('Phone', 'phone', l.phone, { type: 'tel' })}${field('Event type', 'event_type', l.event_type)}${field('Event date', 'event_date', l.event_date || '', { type: 'date' })}</div>
    ${field('Location', 'location', l.location)}
    ${isNew ? field('Message', 'message', l.message, { rows: 4 }) + field('Source', 'source', l.source || 'Manual', { help: 'e.g. Instagram, Referral, Walk-in, WeddingWire' }) : `<h4 class="section-title" style="font-size:18px">Their message</h4><div class="msg">${esc(l.message || '—')}</div>
    <dl class="kv">${l.ref ? `<dt>Reference</dt><dd>${esc(l.ref)}</dd>` : ''}<dt>Source</dt><dd>${esc(srcOf(l))}</dd>${l.utm && Object.keys(l.utm).length ? `<dt>Campaign</dt><dd>${esc(Object.entries(l.utm).map(([k, v]) => k.replace('utm_', '') + ': ' + v).join(' · '))}</dd>` : ''}${l.page ? `<dt>Landing page</dt><dd>${esc(l.page)}</dd>` : ''}${l.referrer ? `<dt>Referrer</dt><dd>${esc(l.referrer)}</dd>` : ''}<dt>Received</dt><dd>${new Date(l.created_at).toLocaleString('en-IN')}</dd></dl>
    <h4 class="section-title" style="font-size:18px">Notes &amp; activity</h4><ul class="timeline">${(l.notes || []).slice().reverse().map(n => `<li>${esc(n.text)}<small>${esc(n.by || '')} · ${fmtAgo(n.at)}</small></li>`).join('') || '<li class="muted">No notes yet.</li>'}</ul>
    <div class="note-add"><input type="text" id="note" placeholder="Add a note — call summary, quote sent, preferences…"><button type="button" class="btn" id="addnote">Add</button></div>`}
  </div>`);
  const d = drawer({
    title: isNew ? 'New enquiry' : `${l.name}${l.partner ? ' & ' + l.partner : ''}`, body,
    onSave: async b => {
      const o = vals(b); if (!o.name) { toast('Name is required', true); return false; }
      const next = { ...l, ...o }; delete next.undefined;
      if (!isNew && o.status !== l.status) next.notes = [...(l.notes || []), { at: new Date().toISOString(), by: session.user.email, text: `Status: ${STATUS_LABEL[l.status]} → ${STATUS_LABEL[o.status]}`, sys: true }];
      const n = $('#note', b); if (n && n.value.trim()) next.notes = [...(next.notes || []), { at: new Date().toISOString(), by: session.user.email, text: n.value.trim() }];
      const saved = await store.upsert('leads', next); Object.assign(l, saved); if (isNew && list) list.unshift(saved);
      toast(isNew ? 'Enquiry added' : 'Saved'); refreshBadge(); if (isNew) route(); else redraw();
    },
    onDelete: isNew ? null : async () => { await store.remove('leads', l.id); toast('Deleted'); refreshBadge(); route(); }
  });
  const an = $('#addnote', body); if (an) an.onclick = async () => {
    const n = $('#note', body); if (!n.value.trim()) return;
    l.notes = [...(l.notes || []), { at: new Date().toISOString(), by: session.user.email, text: n.value.trim() }];
    try { await store.upsert('leads', l); n.value = ''; d.close(); openLead(l, redraw); redraw(); toast('Note added'); } catch (e) { fail(e); }
  };
}

/* ================= PORTFOLIO ================= */
let pfCat = 'all';
async function viewPortfolio(v) {
  let media = await store.list('media');
  const draw = () => {
    const rows = media.filter(m => pfCat === 'all' || (m.categories || []).includes(pfCat));
    v.innerHTML = `<div class="toolbar"><div class="chips"><button class="chip ${pfCat === 'all' ? 'on' : ''}" data-c="all">All <b>${media.length}</b></button>${PCATS.map(([c, t]) => `<button class="chip ${pfCat === c ? 'on' : ''}" data-c="${c}">${t} <b>${media.filter(m => (m.categories || []).includes(c)).length}</b></button>`).join('')}</div><span class="sp"></span><span class="muted" style="font-size:13px">Drag to reorder · order matches the website</span></div><div id="dz"></div><div class="mgrid" id="mg" style="margin-top:16px">${rows.map(m => `<div class="mcard" data-id="${m.id}"><span class="handle" title="Drag to reorder">${I.grip}</span>${m.featured ? '<span class="star">★ Featured</span>' : ''}<div class="ph" data-edit="${m.id}"><img src="${esc(thumb(m.image))}" alt="${esc(m.alt)}" loading="lazy"></div><div class="bd"><b>${esc(m.alt || 'Untitled')}</b><div class="tags">${(m.categories || []).map(c => `<span class="tag">${esc(c)}</span>`).join('')}</div></div>${moveBtns}</div>`).join('')}</div>${rows.length ? '' : '<div class="card empty"><b>No photos here yet</b>Upload some above.</div>'}`;
    $('#dz', v).appendChild(dropzone({ onFiles: async (files, z) => {
      const ups = await uploadImages(files, z); if (!ups.length) return;
      const base = media.length;
      for (const [i, u] of ups.entries()) media.push(await store.upsert('media', { image: u.image, alt: u.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), categories: pfCat === 'all' ? ['wedding'] : [pfCat], featured: false, sort: base + i }));
      toast(`${ups.length} photo${ups.length > 1 ? 's' : ''} added`); draw();
    } }));
    $$('[data-c]', v).forEach(b => b.onclick = () => { pfCat = b.dataset.c; draw(); });
    $$('[data-edit]', v).forEach(p => p.onclick = () => editMedia(media.find(m => m.id === p.dataset.edit)));
    sortable($('#mg', v), async ids => { const rest = media.filter(m => !ids.includes(m.id)).map(m => m.id); const all = pfCat === 'all' ? ids : [...ids, ...rest]; await store.bulkSort('media', all); media = await store.list('media'); toast('Order saved'); });
  };
  const editMedia = m => drawer({
    title: 'Edit photo', body: `<div><img src="${esc(thumb(m.image))}" alt="" style="border-radius:10px;max-height:340px;margin:14px auto;object-fit:contain">${field('Description (alt text)', 'alt', m.alt, { help: 'Describes the photo for Google and screen readers, e.g. "Bride in red lehenga at the mandap".', max: 140 })}<div class="f"><span>Categories</span>${catChecks('categories', m.categories || [])}</div>${toggle('Feature on home page', 'featured', m.featured)}</div>`,
    onSave: async b => { Object.assign(m, vals(b)); await store.upsert('media', m); toast('Saved'); draw(); },
    onDelete: async () => { await store.remove('media', m.id); media = media.filter(x => x.id !== m.id); toast('Photo removed'); draw(); }
  });
  draw();
}

/* ================= STORIES ================= */
async function viewStories(v) {
  let stories = await store.list('stories');
  const draw = () => {
    v.innerHTML = `<div class="toolbar"><span class="muted">${stories.length} couple stories · drag to reorder</span><span class="sp"></span><button class="btn pri" id="new">${I.plus}New story</button></div><div class="mgrid" id="sg">${stories.map(s => `<div class="mcard" data-id="${s.id}"><span class="handle">${I.grip}</span>${s.published ? '' : '<span class="off">Draft</span>'}<div class="ph" data-edit="${s.id}">${s.cover ? `<img src="${esc(thumb(s.cover))}" alt="" loading="lazy">` : ''}</div><div class="bd"><b>${esc(s.names)}</b><small>${esc(s.kind)} · ${(s.gallery || []).length} photos${s.youtube_id ? ' · film' : ''}</small></div>${moveBtns}</div>`).join('')}</div>`;
    $('#new', v).onclick = () => editStory({ names: '', kind: 'Wedding', gallery: [], published: false, sort: stories.length });
    $$('[data-edit]', v).forEach(p => p.onclick = () => editStory(stories.find(s => s.id === p.dataset.edit)));
    sortable($('#sg', v), async ids => { await store.bulkSort('stories', ids); stories = await store.list('stories'); toast('Order saved'); });
  };
  const editStory = s => {
    const isNew = !s.id; let gallery = [...(s.gallery || [])];
    const body = el(`<div>${field('Couple / story title', 'names', s.names, { ph: 'Anisha & Aditya' })}<div class="grid3">${field('URL slug', 'slug', s.slug || '', { help: 'Auto-filled from the title' })}${select('Type', 'kind', s.kind, [['Wedding', 'Wedding'], ['Pre-Wedding', 'Pre-wedding'], ['Engagement', 'Engagement'], ['Reception', 'Reception']])}${field('Setting', 'setting', s.setting, { ph: 'Palace wedding, Udaipur' })}</div>
      ${field('Intro', 'intro', s.intro, { rows: 2, max: 240 })}${field('Story (optional)', 'body', s.body, { rows: 4, help: 'A longer write-up shown under the intro.' })}
      <div id="imgs" class="grid2"></div>${field('Wedding film (YouTube link)', 'youtube', s.youtube_id ? 'https://youtu.be/' + s.youtube_id : '', { type: 'url', ph: 'https://youtu.be/…' })}<div class="yt" id="ytp"></div>
      ${toggle('Published on website', 'published', s.published)}
      <h4 class="section-title" style="font-size:20px">Gallery <span class="muted" style="font-size:14px;font-family:var(--f-ui)">— drag to reorder, set each photo's filter tab</span></h4><div id="gdz"></div><div class="toolbar" style="margin:10px 0 0"><button type="button" class="btn sm" id="gpick">Add from library</button><span class="muted" id="gcount"></span></div><div class="gallery-edit" id="gal"></div></div>`);
    const cover = imageField('Cover (client grid)', s.cover, { help: 'Portrait or square works best.' }), hero = imageField('Banner image', s.hero, { widths: [800, 1600, 2400], help: 'Wide landscape, shown at the top of the story.' });
    $('#imgs', body).append(cover, hero);
    const nameIn = $('[name=names]', body), slugIn = $('[name=slug]', body); let slugTouched = !!s.slug;
    slugIn.oninput = () => slugTouched = true; nameIn.oninput = () => { if (!slugTouched) slugIn.value = slugify(nameIn.value); };
    const yt = $('[name=youtube]', body), ytp = $('#ytp', body); const ytDraw = () => { const id = youtubeId(yt.value); ytp.innerHTML = id ? `<img src="https://img.youtube.com/vi/${id}/mqdefault.jpg" alt=""><span class="status-dot" style="--c:var(--ok)">Film linked</span>` : yt.value ? '<span class="status-dot" style="--c:var(--bad)">Not a valid YouTube link</span>' : ''; }; yt.oninput = ytDraw; ytDraw();
    const gal = $('#gal', body);
    const gdraw = () => {
      gal.innerHTML = gallery.map((g, i) => `<div class="gi" data-id="${i}"><img src="${esc(thumb(g.image))}" alt=""><button type="button" data-rm="${i}" aria-label="Remove">${I.x}</button><select data-cat="${i}" aria-label="Filter tab">${[['ceremony', 'Ceremony'], ['portraits', 'Portraits'], ['celebrations', 'Celebrations']].map(([c, t]) => `<option value="${c}" ${(g.categories || [])[0] === c ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`).join('');
      $('#gcount', body).textContent = gallery.length + ' photos';
      $$('[data-rm]', gal).forEach(b => b.onclick = e => { e.stopPropagation(); gallery.splice(+b.dataset.rm, 1); gdraw(); });
      $$('[data-cat]', gal).forEach(sel => { sel.onclick = e => e.stopPropagation(); sel.onchange = () => { const g = gallery[+sel.dataset.cat]; g.categories = [sel.value, ...(g.categories || []).filter(c => c !== sel.value && !['ceremony', 'portraits', 'celebrations'].includes(c))]; }; });
      sortable(gal, ids => { gallery = ids.map(i => gallery[+i]); gdraw(); });
    };
    $('#gdz', body).appendChild(dropzone({ onFiles: async (files, z) => { const ups = await uploadImages(files, z); ups.forEach(u => gallery.push({ image: u.image, alt: s.names || '', categories: ['portraits'] })); gdraw(); } }));
    $('#gpick', body).onclick = async () => { const m = await pickMedia(true); if (m) { m.forEach(x => gallery.push({ image: x.image, alt: x.alt, categories: (x.categories || []).filter(c => ['ceremony', 'portraits', 'celebrations'].includes(c)).concat(['portraits']).slice(0, 1) })); gdraw(); } };
    gdraw(); liveCounts(body);
    drawer({ title: isNew ? 'New story' : s.names, body, wide: true,
      onSave: async b => {
        const o = vals(b); if (!o.names) { toast('Add a title', true); return false; }
        const next = { ...s, names: o.names, slug: o.slug || slugify(o.names), kind: o.kind, setting: o.setting, intro: o.intro, body: o.body, published: o.published, youtube_id: youtubeId(o.youtube), cover: cover._value, hero: hero._value || cover._value, gallery };
        if (stories.some(x => x.slug === next.slug && x.id !== s.id)) next.slug += '-' + Math.random().toString(36).slice(2, 5);
        await store.upsert('stories', next); stories = await store.list('stories'); toast('Story saved'); draw();
      },
      onDelete: isNew ? null : async () => { await store.remove('stories', s.id); stories = stories.filter(x => x.id !== s.id); toast('Story deleted'); draw(); } });
  };
  draw();
}

/* ================= FILMS ================= */
async function viewFilms(v) {
  let films = await store.list('films');
  const draw = () => {
    v.innerHTML = `<div class="toolbar"><span class="muted">${films.length} films · ★ = shown on home page · drag to reorder</span><span class="sp"></span><button class="btn pri" id="new">${I.plus}Add film</button></div><div class="mgrid" id="fg" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${films.map(f => `<div class="mcard wide-card" data-id="${f.id}"><span class="handle">${I.grip}</span>${f.published ? (f.featured ? '<span class="star">★ Home</span>' : '') : '<span class="off">Hidden</span>'}<div class="ph" data-edit="${f.id}">${f.cover ? `<img src="${esc(thumb(f.cover))}" alt="" loading="lazy">` : ''}</div><div class="bd"><b>${esc(f.title)}</b><small>${esc(f.subtitle || '')}${f.duration ? ' · ' + esc(f.duration) : ''} · ${f.youtube_id ? '<span style="color:var(--ok)">YouTube linked</span>' : '<span style="color:var(--warn)">No video yet</span>'}</small></div>${moveBtns}</div>`).join('')}</div>`;
    $('#new', v).onclick = () => editFilm({ title: '', featured: true, published: true, sort: films.length });
    $$('[data-edit]', v).forEach(p => p.onclick = () => editFilm(films.find(f => f.id === p.dataset.edit)));
    sortable($('#fg', v), async ids => { await store.bulkSort('films', ids); films = await store.list('films'); toast('Order saved'); });
  };
  const editFilm = f => {
    const isNew = !f.id;
    const body = el(`<div>${field('Title', 'title', f.title, { ph: 'A Timeless Beginning' })}<div class="grid2">${field('Subtitle', 'subtitle', f.subtitle, { ph: 'Wedding film' })}${field('Duration', 'duration', f.duration, { ph: '04:12' })}</div>${field('YouTube link', 'youtube', f.youtube_id ? 'https://youtu.be/' + f.youtube_id : '', { type: 'url', ph: 'https://www.youtube.com/watch?v=…', help: 'Paste any YouTube URL — watch, share, Shorts or embed links all work.' })}<div class="yt" id="ytp"></div><div id="cv"></div>${toggle('Show on home page', 'featured', f.featured)} ${toggle('Published', 'published', f.published)}</div>`);
    const cover = imageField('Cover image', f.cover, { help: 'Landscape 16:9. Or use the YouTube thumbnail →' }); $('#cv', body).appendChild(cover);
    const yt = $('[name=youtube]', body), ytp = $('#ytp', body);
    const ytDraw = () => { const id = youtubeId(yt.value); ytp.innerHTML = id ? `<img src="https://img.youtube.com/vi/${id}/mqdefault.jpg" alt=""><button type="button" class="btn sm" id="usey">Use as cover</button>` : yt.value ? '<span class="status-dot" style="--c:var(--bad)">Not a valid YouTube link</span>' : ''; const u = $('#usey', ytp); if (u) u.onclick = () => { cover._value = { src: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`, set: {} }; $('.thumb', cover).innerHTML = `<img src="https://img.youtube.com/vi/${id}/mqdefault.jpg" alt="">`; toast('YouTube thumbnail set as cover'); }; };
    yt.oninput = ytDraw; ytDraw();
    drawer({ title: isNew ? 'Add film' : f.title, body,
      onSave: async b => { const o = vals(b); if (!o.title) { toast('Add a title', true); return false; }
        const next = { ...f, title: o.title, subtitle: o.subtitle, duration: o.duration, youtube_id: youtubeId(o.youtube), featured: o.featured, published: o.published, cover: cover._value, slug: f.slug || slugify(o.title) || uuid().slice(0, 8) };
        await store.upsert('films', next); films = await store.list('films'); toast('Film saved'); draw(); },
      onDelete: isNew ? null : async () => { await store.remove('films', f.id); films = films.filter(x => x.id !== f.id); toast('Film removed'); draw(); } });
  };
  draw();
}

/* ================= HERO CAROUSEL ================= */
async function viewHero(v) {
  let slides = await store.list('hero_slides');
  const draw = () => {
    v.innerHTML = `<div class="toolbar"><span class="muted">The full-screen slideshow at the top of the home page. Images or looping videos · drag to reorder.</span><span class="sp"></span><button class="btn pri" id="new">${I.plus}Add slide</button></div><div class="mgrid" id="hg" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${slides.map((s, i) => `<div class="mcard wide-card" data-id="${s.id}"><span class="handle">${I.grip}</span>${s.active ? `<span class="star">${s.kind === 'video' ? '▶ Video' : 'Slide ' + (i + 1)}</span>` : '<span class="off">Hidden</span>'}<div class="ph" data-edit="${s.id}">${s.kind === 'video' && s.video_url ? `<video src="${esc(s.video_url)}" muted loop playsinline autoplay ${s.poster ? `poster="${esc(thumb(s.poster))}"` : ''}></video>` : s.image ? `<img src="${esc(thumb(s.image))}" alt="">` : ''}</div><div class="bd"><b>${esc((s.heading || '').replace(/\n/g, ' ') || 'No heading')}</b><small>${esc(s.eyebrow || '')}</small></div>${moveBtns}</div>`).join('')}</div>${slides.length ? '' : '<div class="card empty"><b>No slides</b>The website keeps its built-in slides until you add one.</div>'}`;
    $('#new', v).onclick = () => editSlide({ kind: 'image', active: true, sort: slides.length, eyebrow: slides[0]?.eyebrow || '', heading: slides[0]?.heading || '', button_label: 'Explore portfolio', button_link: 'portfolio.html' });
    $$('[data-edit]', v).forEach(p => p.onclick = () => editSlide(slides.find(s => s.id === p.dataset.edit)));
    sortable($('#hg', v), async ids => { await store.bulkSort('hero_slides', ids); slides = await store.list('hero_slides'); toast('Order saved'); });
  };
  const editSlide = s => {
    const isNew = !s.id;
    const body = el(`<div><div class="seg" style="margin:14px 0 4px"><button type="button" data-k="image" class="${s.kind !== 'video' ? 'on' : ''}">${I.photo}Image</button><button type="button" data-k="video" class="${s.kind === 'video' ? 'on' : ''}">${I.film}Video</button></div>
      <div id="media"></div>${field('Small line above heading', 'eyebrow', s.eyebrow, { max: 70 })}${field('Heading', 'heading', s.heading, { rows: 2, help: 'Use a line break for two lines.', max: 60 })}<div class="grid2">${field('Button label', 'button_label', s.button_label)}${field('Button link', 'button_link', s.button_link, { ph: 'portfolio.html' })}</div>${toggle('Show this slide', 'active', s.active)}</div>`);
    let kind = s.kind || 'image';
    const img = imageField('Slide image', s.image, { widths: [800, 1600, 2400], help: 'Landscape, at least 2000px wide. Faces near the centre stay visible on phones.' });
    const vid = imageField('Video file', s.video_url, { video: true, help: 'MP4 or WebM, under 50 MB. Best: 10–20 s, 1080p, no sound needed (it plays muted).' });
    const poster = imageField('Poster image (shown while video loads)', s.poster, { widths: [800, 1600, 2400] });
    const m = $('#media', body); const paint = () => { m.innerHTML = ''; kind === 'video' ? m.append(vid, poster) : m.append(img); };
    $$('[data-k]', body).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]', body).forEach(x => x.classList.toggle('on', x === b)); paint(); });
    paint(); liveCounts(body);
    drawer({ title: isNew ? 'Add slide' : 'Edit slide', body,
      onSave: async b => { const o = vals(b);
        if (kind === 'image' && !img._value) { toast('Upload an image', true); return false; }
        if (kind === 'video' && !vid._value) { toast('Upload a video', true); return false; }
        await store.upsert('hero_slides', { ...s, ...o, kind, image: kind === 'image' ? img._value : (poster._value || s.image || null), video_url: kind === 'video' ? vid._value : null, poster: kind === 'video' ? poster._value : null });
        slides = await store.list('hero_slides'); toast('Slide saved'); draw(); },
      onDelete: isNew ? null : async () => { await store.remove('hero_slides', s.id); slides = slides.filter(x => x.id !== s.id); toast('Slide removed'); draw(); } });
  };
  draw();
}

/* ================= PAGE-BY-PAGE EDITOR ================= */
/* Default text/images = what the website shows out of the box. Editors pre-fill with these so you always see the live wording. */
const IMG = p => ({ src: '/assets/img/' + p, _def: true });
const DEF = {
  home: {
    intro_eyebrow: "Million's Photography & Films", intro_title: 'We capture real emotions, genuine connections and the moments that matter.',
    intro_body: 'From the quiet in-between moments to the big celebrations, we tell your wedding story with honesty, creativity and a deep understanding of what makes it yours.',
    intro_body2: 'Candid and traditional photography, cinematic films, drone coverage and live screening — one team, in the city or wherever your celebration takes you.',
    intro_link: 'Meet the team', intro_image: IMG('intro-kiss.jpg'),
    stats: [{ value: '1000+', label: 'Weddings covered' }, { value: '5', label: 'Coverage styles' }, { value: 'Photo · Film', label: 'One team' }, { value: 'Anywhere', label: 'We travel for you' }],
    films_title: 'Films', films_sub: 'Cinematic wedding films that bring your story to life, with real emotions and timeless moments.',
    services_eyebrow: 'What we do', services_title: 'Our Services',
    services: [
      { title: 'Candid Photography', text: "Unposed, honest frames of the laughter, tears and glances you'll want to relive." },
      { title: 'Traditional Coverage', text: 'Every ritual, every family portrait — complete, beautifully lit coverage of your ceremonies.' },
      { title: 'Cinematic Films', text: 'Story-led wedding films, teasers and highlight reels with sound design that moves you.' },
      { title: 'Pre-Wedding Shoots', text: "Destination and city pre-weddings — our team's speciality — styled around who you are." },
      { title: 'Drone Shoots', text: 'Sweeping aerial views of your venue, baraat and celebrations from above.' },
      { title: 'Live Screening', text: 'Stream the ceremony live to screens at the venue, so every guest sees the moment.' }],
    clients_title: 'Our Clients', clients_sub: 'Every couple. A story worth telling.',
    cta_banner: 'Cinematic love, captured beautifully', cta_button: 'Contact us', cta_image: IMG('about-banner.jpg'),
    quote: 'Your moments. Our commitment.',
  },
  about: {
    title: 'About Us', subtitle: 'The people behind your stories.', banner: IMG('about-hero.jpg'),
    intro_title: 'More than photographs.\nMemories that stay.', intro_image: IMG('about-intro.jpg'),
    intro_body1: 'We believe in a creative, people-first approach to wedding photography and films — capturing real moments, genuine emotions and the in-between stories that make your celebration truly yours.',
    intro_body2: 'Our focus is on crafting timeless visual stories that feel honest, cinematic and full of life, so you can relive not just how it looked, but how it felt, for years to come.',
    stats: [{ value: '1000+', label: 'Weddings covered' }, { value: '5', label: 'Ways we cover your day' }, { value: '2', label: 'Founders, one vision' }, { value: '1', label: 'Team, start to finish' }],
    founders_title: 'Meet the Founders', team_title: 'The Team', team_sub: 'Different talents. One shared vision.',
    approach_title: 'Our Approach',
    approach: [{ title: 'Observe', text: 'We notice the real moments, the quiet details and the emotions as they naturally unfold.' }, { title: 'Connect', text: 'We take the time to understand your story, your people and what truly matters to you.' }, { title: 'Create', text: 'We turn moments into timeless photographs and films that feel authentic and full of life.' }],
    journey_eyebrow: 'How it works', journey_title: 'Your journey with us',
    journey: [{ title: 'Enquire', text: "Share your date, venue and plans. We'll confirm availability and set up a call." }, { title: 'Plan', text: 'We build a coverage plan and custom package around your events and budget.' }, { title: 'Celebrate', text: 'Our photo and film team covers every ritual — candid, traditional, drone and live.' }, { title: 'Relive', text: 'Edited galleries, albums and your cinematic film — yours to keep, forever.' }],
    cta_title: "Let's tell your story", cta_image: IMG('about-banner.jpg'),
  },
  portfolio_page: { title: 'Portfolio', subtitle: 'Moments we were trusted to keep.', cta_title: 'Your story could be next', cta_image: IMG('p06.jpg') },
  films_page: {
    title: 'Films', subtitle: 'Cinematic wedding films that bring your story to life.', featured_slug: '', featured_label: '',
    method_eyebrow: 'The way we film', method_title: 'Stories, not just footage', method_image: IMG('team-3.jpg'),
    method_body1: 'Every film is built around your story — the vows, the speeches, the music you love. We shoot with cinema cameras, gimbals and drones, then craft each edit with colour grading and sound design.',
    method_body2: 'Choose a short teaser for sharing, a highlight film, or a full-length documentary of every ritual.',
  },
  clients_page: { title: 'Our Clients', subtitle: 'Every couple. A story worth telling.', cta_title: 'Cinematic love, captured beautifully', cta_image: IMG('about-banner.jpg') },
  contact_page: {
    title: 'Contact Us', subtitle: "Let's create something worth remembering.", banner: IMG('contact-hero.jpg'),
    side_title: 'Tell us your story', side_body: "From your first celebration to the moments you'll treasure forever, we'd love to hear what you're planning.", side_image: IMG('contact-portrait.jpg'),
    form_title: 'Enquire about your date', form_sub: "Share a few details and we'll take it from here.",
    quote: 'Your moments. Our commitment.', faq_title: 'Questions, answered',
  },
};
const T = (k, label, o = {}) => ({ k, label, ...o });
const HEADER = key => ({ id: 'header', t: 'Page header', d: 'Title and subtitle at the top of the page', fields: [T('title', 'Page title'), T('subtitle', 'Subtitle')], imgs: DEF[key].banner ? [T('banner', 'Banner image (wide)', { widths: [800, 1600, 2400] })] : [], sec: DEF[key].banner ? key + '.banner' : null, secLabel: 'Show banner image' });

/* D = { hero, films, stories, media, faqs, team } loaded once per page view */
const pub = a => (a || []).filter(x => x.published !== false);
const PAGES = [
  { id: 'home', t: 'Home', url: '/', key: 'home', sections: [
    { id: 'hero', t: 'Hero carousel', d: 'Full-screen slideshow at the very top — images or looping videos', count: D => `${(D.hero || []).filter(x => x.active !== false).length} slides`, run: (p) => viewHero(p) },
    { id: 'intro', t: 'Intro / bio', d: 'The studio introduction next to the photo', fields: [T('intro_eyebrow', 'Small label'), T('intro_title', 'Headline', { rows: 2, max: 140 }), T('intro_body', 'Paragraph 1', { rows: 4 }), T('intro_body2', 'Paragraph 2', { rows: 3 }), T('intro_link', 'Link text (goes to About)')], imgs: [T('intro_image', 'Intro photo (portrait)')] },
    { id: 'stats', t: 'Numbers strip', d: 'Four highlight numbers', sec: 'home.stats', stats: 'stats', count: (D, V) => `${(V.stats || []).filter(s => s.value).length} items` },
    { id: 'films', t: 'Films', d: 'Films marked “Show on home page” appear here (up to 6)', sec: 'home.films', fields: [T('films_title', 'Section title'), T('films_sub', 'Section text', { rows: 2 })], count: D => `${Math.min(6, pub(D.films).filter(f => f.featured).length)} on home`, run: p => viewFilms(p) },
    { id: 'services', t: 'Our services', d: 'The numbered services grid', sec: 'home.services', fields: [T('services_eyebrow', 'Small label'), T('services_title', 'Section title')], list: { k: 'services', item: 'service', fields: [T('title', 'Service name'), T('text', 'Description', { rows: 2 })] }, count: (D, V) => `${(V.services || []).filter(s => s.title).length} services` },
    { id: 'clients', t: 'Our clients', d: 'Couple stories carousel — every published story shows here', sec: 'home.clients', fields: [T('clients_title', 'Section title'), T('clients_sub', 'Section text')], count: D => `${pub(D.stories).length} stories`, run: p => viewStories(p) },
    { id: 'cta', t: 'Banner', d: 'Full-width photo banner with a button', sec: 'home.cta', fields: [T('cta_banner', 'Headline'), T('cta_button', 'Button text')], imgs: [T('cta_image', 'Background photo (wide)', { widths: [800, 1600, 2400] })] },
    { id: 'quote', t: 'Quote band', d: 'The closing one-line quote', sec: 'home.quote', fields: [T('quote', 'Quote')] },
  ] },
  { id: 'about', t: 'About Us', url: '/about', key: 'about', sections: [
    HEADER('about'),
    { id: 'intro', t: 'Studio bio', d: 'Who you are and how you work', fields: [T('intro_title', 'Headline', { rows: 2, help: 'Press Enter for a line break.' }), T('intro_body1', 'Paragraph 1', { rows: 4 }), T('intro_body2', 'Paragraph 2', { rows: 4 })], imgs: [T('intro_image', 'Photo')] },
    { id: 'stats', t: 'Numbers strip', d: 'Four highlight numbers', sec: 'about.stats', stats: 'stats', count: (D, V) => `${(V.stats || []).filter(s => s.value).length} items` },
    { id: 'team', t: 'Founders & team', d: 'People cards — mark someone as founder to show them large', sec: 'about.founders', secLabel: 'Show founders', fields: [T('founders_title', 'Founders title'), T('team_title', 'Team title'), T('team_sub', 'Team text')], count: D => `${(D.team || []).filter(t => t.is_founder).length} founders · ${(D.team || []).filter(t => !t.is_founder).length} team`, run: p => editTeam(p) },
    { id: 'approach', t: 'Our approach', d: 'Three short pillars', sec: 'about.approach', fields: [T('approach_title', 'Section title')], list: { k: 'approach', item: 'pillar', fields: [T('title', 'Title'), T('text', 'Text', { rows: 2 })] }, count: (D, V) => `${(V.approach || []).filter(s => s.title).length} pillars` },
    { id: 'journey', t: 'Your journey', d: 'The step-by-step “how it works” timeline', sec: 'about.journey', fields: [T('journey_eyebrow', 'Small label'), T('journey_title', 'Section title')], list: { k: 'journey', item: 'step', fields: [T('title', 'Step name'), T('text', 'Text', { rows: 2 })] }, count: (D, V) => `${(V.journey || []).filter(s => s.title).length} steps` },
    { id: 'cta', t: 'Banner', d: 'Closing photo banner', sec: 'about.cta', fields: [T('cta_title', 'Headline')], imgs: [T('cta_image', 'Background photo (wide)', { widths: [800, 1600, 2400] })] },
  ] },
  { id: 'portfolio', t: 'Portfolio', url: '/portfolio', key: 'portfolio_page', sections: [
    HEADER('portfolio_page'),
    { id: 'photos', t: 'Photos', d: 'The gallery grid with filter tabs — upload, tag and reorder', count: D => `${(D.media || []).length} photos`, run: p => viewPortfolio(p) },
    { id: 'cta', t: 'Banner', d: 'Closing photo banner', sec: 'portfolio_page.cta', fields: [T('cta_title', 'Headline')], imgs: [T('cta_image', 'Background photo (wide)', { widths: [800, 1600, 2400] })] },
  ] },
  { id: 'films', t: 'Films', url: '/films', key: 'films_page', sections: [
    HEADER('films_page'),
    { id: 'featured', t: 'Featured film', d: 'The big film at the top of the page', sec: 'films_page.featured', featured: true, fields: [T('featured_label', 'Caption under the film', { help: 'Leave empty to use “Featured · film title”.' })] },
    { id: 'films', t: 'All films', d: 'Add YouTube films, covers and order', count: D => `${pub(D.films).length} published`, run: p => viewFilms(p) },
    { id: 'method', t: 'The way we film', d: 'Text and photo about your filmmaking', sec: 'films_page.method', fields: [T('method_eyebrow', 'Small label'), T('method_title', 'Headline'), T('method_body1', 'Paragraph 1', { rows: 4 }), T('method_body2', 'Paragraph 2', { rows: 3 })], imgs: [T('method_image', 'Photo')] },
  ] },
  { id: 'clients', t: 'Clients', url: '/clients', key: 'clients_page', sections: [
    HEADER('clients_page'),
    { id: 'stories', t: 'Client stories', d: 'Each story gets its own page with gallery and film', count: D => `${pub(D.stories).length} published`, run: p => viewStories(p) },
    { id: 'cta', t: 'Banner', d: 'Closing photo banner', sec: 'clients_page.cta', fields: [T('cta_title', 'Headline')], imgs: [T('cta_image', 'Background photo (wide)', { widths: [800, 1600, 2400] })] },
  ] },
  { id: 'contact', t: 'Contact Us', url: '/contact', key: 'contact_page', sections: [
    HEADER('contact_page'),
    { id: 'details', t: 'Contact details', d: 'Email, phone, WhatsApp, address, hours — also used in the footer', custom: 'contact' },
    { id: 'side', t: 'Intro & photo', d: 'The text and portrait beside the form', fields: [T('side_title', 'Headline'), T('side_body', 'Text', { rows: 3 })], imgs: [T('side_image', 'Photo (portrait)')] },
    { id: 'form', t: 'Enquiry form', d: 'Form heading — submissions arrive in Enquiries', fields: [T('form_title', 'Form title'), T('form_sub', 'Form text')] },
    { id: 'quote', t: 'Quote band', d: 'One-line quote under the form', sec: 'contact_page.quote', fields: [T('quote', 'Quote')] },
    { id: 'faqs', t: 'FAQs', d: 'Questions & answers (also shown to Google)', sec: 'contact_page.faq', fields: [T('faq_title', 'Section title')], count: D => `${pub(D.faqs).length} published`, run: p => editFaqs(p) },
    { id: 'map', t: 'Map', d: 'Google map at the bottom — set the search text in Contact details', sec: 'contact_page.map' },
  ] },
  { id: 'global', t: 'Header & Footer', url: '/', key: null, sections: [
    { id: 'announce', t: 'Announcement bar', d: 'Thin bar above the header on every page', custom: 'announce' },
    { id: 'footer', t: 'Footer', d: 'Tagline, links and copyright on every page', custom: 'footer' },
    { id: 'social', t: 'Social links', d: 'Icons in the footer and contact page', custom: 'social' },
  ] },
];
const PAGE_ROUTES = PAGES.map(p => p.id);

async function loadContent() {
  const t = ['hero_slides', 'films', 'stories', 'media', 'faqs', 'team'];
  const r = await Promise.all(t.map(x => store.list(x).catch(() => [])));
  return { hero: r[0], films: r[1], stories: r[2], media: r[3], faqs: r[4], team: r[5] };
}
const withDef = (key, S) => { const d = DEF[key] || {}, s = S[key] || {}; const o = { ...d }; Object.entries(s).forEach(([k, v]) => { if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) o[k] = v; }); return o; };

async function viewPage(v, secId) {
  const P = PAGES.find(p => p.id === (location.hash.slice(2).split('/')[0])) || PAGES[0];
  const [S, D] = await Promise.all([store.settings(), loadContent()]);
  const V = P.key ? withDef(P.key, S) : {}; const layout = S.layout || {};
  let cur = P.sections.find(s => s.id === secId) || P.sections[0];
  const badge = s => { const on = !s.sec || layout[s.sec] !== false; const c = s.count ? s.count(D, V) : ''; return `${c ? `<small>${esc(c)}</small>` : ''}${on ? '' : '<small class="hid">Hidden</small>'}`; };
  v.innerHTML = `<div class="pg-head card"><div><p class="kicker">Website page</p><h2>${esc(P.t)}</h2><p class="help">Pick a section below, edit it and press <b>Save</b> — the live website updates instantly.</p></div><span class="sp"></span><a class="btn" href="${P.url}" target="_blank" rel="noopener">View page ↗</a></div>
    <div class="pg-wrap"><nav class="pg-secs" aria-label="Sections">${P.sections.map((s, i) => `<button data-s="${s.id}" class="${s === cur ? 'on' : ''}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="tx"><b>${esc(s.t)}</b>${badge(s)}</span></button>`).join('')}</nav><div class="pg-panel" id="pgp"></div></div>`;
  const panel = $('#pgp', v);
  const open = s => { cur = s; $$('.pg-secs button', v).forEach(b => b.classList.toggle('on', b.dataset.s === s.id)); history.replaceState(null, '', `#/${P.id}/${s.id}`); renderSection(panel, P, s, S, D, V, () => viewPage(v, s.id)); if (window.innerWidth < 860) panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $$('.pg-secs button', v).forEach(b => b.onclick = () => open(P.sections.find(s => s.id === b.dataset.s)));
  renderSection(panel, P, cur, S, D, V, () => viewPage(v, cur.id));
}

function listEditor(spec, items) {
  let rows = (items || []).map(x => ({ ...x }));
  const w = el(`<div class="f"><span>${esc(spec.item[0].toUpperCase() + spec.item.slice(1))}s <small class="muted">— use ↑ ↓ to reorder</small></span><div class="le"></div><button type="button" class="btn sm">${I.plus}Add ${esc(spec.item)}</button></div>`);
  const box = $('.le', w);
  const draw = () => {
    box.innerHTML = rows.map((r, i) => `<div class="le-row" data-id="${i}"><span class="le-n">${String(i + 1).padStart(2, '0')}</span><div class="le-f">${spec.fields.map(f => f.rows ? `<textarea rows="${f.rows}" data-i="${i}" data-f="${f.k}" placeholder="${esc(f.label)}">${esc(r[f.k] || '')}</textarea>` : `<input type="text" data-i="${i}" data-f="${f.k}" value="${esc(r[f.k] || '')}" placeholder="${esc(f.label)}">`).join('')}</div><div class="le-a">${moveBtns}<button type="button" class="btn sm ghost danger" data-rm="${i}" aria-label="Remove">${I.x}</button></div></div>`).join('') || '<p class="muted">None yet.</p>';
    $$('[data-f]', box).forEach(inp => inp.oninput = () => rows[+inp.dataset.i][inp.dataset.f] = inp.value);
    $$('[data-rm]', box).forEach(b => b.onclick = () => { rows.splice(+b.dataset.rm, 1); draw(); });
    $$('[data-move]', box).forEach(b => b.onclick = e => { e.stopPropagation(); const i = +b.closest('[data-id]').dataset.id, j = b.dataset.move === 'up' ? i - 1 : i + 1; if (j < 0 || j >= rows.length) return; [rows[i], rows[j]] = [rows[j], rows[i]]; draw(); });
  };
  $(':scope > button', w).onclick = () => { rows.push({}); draw(); const l = $$('[data-f]', box); l[l.length - spec.fields.length]?.focus(); };
  draw(); w._get = () => rows.map(r => Object.fromEntries(spec.fields.map(f => [f.k, String(r[f.k] || '').trim()]))).filter(r => r[spec.fields[0].k]);
  return w;
}
function statsEditor(items) {
  const rows = [0, 1, 2, 3].map(i => ({ ...(items || [])[i] }));
  const w = el(`<div class="f"><span>Numbers <small class="muted">— e.g. “1000+” counts up on the website; words like “Anywhere” show as text</small></span><div class="stat-ed">${rows.map((r, i) => `<div><input type="text" data-sv="${i}" value="${esc(r.value || '')}" placeholder="Value"><input type="text" data-sl="${i}" value="${esc(r.label || '')}" placeholder="Label"></div>`).join('')}</div></div>`);
  w._get = () => rows.map((_, i) => ({ value: $(`[data-sv="${i}"]`, w).value.trim(), label: $(`[data-sl="${i}"]`, w).value.trim() })).filter(r => r.value);
  return w;
}

async function renderSection(panel, P, s, S, D, V, reload) {
  panel.innerHTML = '';
  const layout = S.layout || {}, on = !s.sec || layout[s.sec] !== false;
  const card = el(`<div class="card sec-card"><div class="card-h"><div><h3>${esc(s.t)}</h3><p class="help" style="margin:2px 0 0">${esc(s.d || '')}</p></div><span class="sp"></span>${s.count ? `<span class="tag">${esc(s.count(D, V))}</span>` : ''}</div><div class="card-b"></div></div>`);
  const b = $('.card-b', card); panel.appendChild(card);
  let vis = null;
  if (s.sec) { vis = el(`<div class="visrow">${toggle(s.secLabel || 'Show this section on the website', 'sec_visible', on)}</div>`); b.appendChild(vis); }
  const fieldsBox = el('<div></div>'); b.appendChild(fieldsBox);
  (s.fields || []).forEach(f => fieldsBox.insertAdjacentHTML('beforeend', field(f.label, f.k, String(V[f.k] ?? ''), { rows: f.rows, max: f.max, help: f.help || '' })));
  const imgEls = (s.imgs || []).map(f => { const cur = V[f.k]; const w = imageField(f.label, cur, { widths: f.widths, help: cur && cur._def ? 'Showing the built-in photo. Upload or pick to replace it; Remove restores the built-in one.' : 'Remove restores the built-in photo.' }); w._k = f.k; w._orig = cur; return w; });
  if (imgEls.length) { const g = el(`<div class="${imgEls.length > 1 ? 'grid2' : ''}"></div>`); imgEls.forEach(x => g.appendChild(x)); b.appendChild(g); }
  let le = null, se = null, feat = null;
  if (s.list) { le = listEditor(s.list, V[s.list.k]); b.appendChild(le); }
  if (s.stats) { se = statsEditor(V[s.stats]); b.appendChild(se); }
  if (s.featured) {
    const films = pub(D.films);
    feat = el(`<label class="f"><span>Which film</span><select name="featured_slug"><option value="">Built-in featured film</option>${films.map(f => `<option value="${esc(f.slug)}" ${f.slug === V.featured_slug ? 'selected' : ''}>${esc(f.title)}</option>`).join('')}</select></label>`);
    fieldsBox.prepend(feat);
  }
  if (s.custom) await customSection(s.custom, b, S);
  liveCounts(b);
  const hasSettings = P.key && ((s.fields || []).length || imgEls.length || le || se || feat);
  if (hasSettings || vis) {
    const bar = el(`<div class="savebar"><button class="btn pri">Save ${esc(s.t.toLowerCase())}</button><span class="muted" style="font-size:13px">Changes go live as soon as you save.</span></div>`); b.appendChild(bar);
    $('button', bar).onclick = async () => {
      const btn = $('button', bar); btn.disabled = true;
      try {
        const latest = await store.settings();
        if (hasSettings) {
          const o = vals(fieldsBox), next = { ...(latest[P.key] || {}) };
          (s.fields || []).forEach(f => { const val = o[f.k]; if (val === (DEF[P.key] || {})[f.k] || val === '') delete next[f.k]; else next[f.k] = val; });
          if (feat) { if (o.featured_slug) next.featured_slug = o.featured_slug; else delete next.featured_slug; }
          imgEls.forEach(w => { if (!w._value || w._value._def) delete next[w._k]; else next[w._k] = w._value; });
          if (le) next[s.list.k] = le._get();
          if (se) next[s.stats] = se._get();
          await store.setSetting(P.key, next); S[P.key] = next;
        }
        if (vis) { const lay = { ...(latest.layout || {}) }; const want = $('[name=sec_visible]', vis).checked; if (want) delete lay[s.sec]; else lay[s.sec] = false; await store.setSetting('layout', lay); }
        toast('Saved — live on the website'); reload();
      } catch (e) { fail(e); btn.disabled = false; }
    };
  }
  if (s.run) {
    const sub = el('<div class="sec-sub"></div>'); panel.appendChild(sub);
    await s.run(sub);
  }
}

async function customSection(kind, b, S) {
  const save = fn => { const bar = el('<div class="savebar"><button class="btn pri">Save</button></div>'); $('button', bar).onclick = async () => { $('button', bar).disabled = true; try { await fn(); toast('Saved — live on the website'); } catch (e) { fail(e); } $('button', bar).disabled = false; }; b.appendChild(bar); };
  if (kind === 'contact') {
    const c = S.contact || {};
    b.insertAdjacentHTML('beforeend', `<div class="grid2">${field('Email', 'email', c.email, { type: 'email' })}${field('Phone (display)', 'phone', c.phone, { type: 'tel', ph: '+91 98765 43210' })}</div>${field('WhatsApp number', 'whatsapp', c.whatsapp, { ph: '919876543210', help: 'Country code + number, digits only. Turns on WhatsApp enquiries and the floating chat button.' })}${field('Studio address', 'address', c.address, { rows: 2 })}${field('Map search text', 'map_query', c.map_query, { help: 'What Google Maps should search for — usually the business name and area.' })}${field('Hours', 'hours', c.hours, { ph: 'Mon–Sat, 10am–7pm' })}`);
    save(async () => { const o = vals(b); o.whatsapp = (o.whatsapp || '').replace(/\D/g, ''); delete o.sec_visible; await store.setSetting('contact', o); });
  } else if (kind === 'social') {
    const so = S.social || {};
    b.insertAdjacentHTML('beforeend', ['instagram', 'facebook', 'youtube', 'pinterest'].map(k => field(k[0].toUpperCase() + k.slice(1), k, so[k], { type: 'url', ph: `https://www.${k}.com/yourstudio` })).join(''));
    save(() => store.setSetting('social', vals(b)));
  } else if (kind === 'footer') {
    const f = S.footer || {}; let links = [...(f.links || [])];
    b.insertAdjacentHTML('beforeend', `${field('Tagline', 'tagline', f.tagline, { rows: 2 })}<div class="grid2">${field('Left column title', 'cta_title', f.cta_title)}${field('Left column text', 'cta_text', f.cta_text)}</div>${field('Copyright text', 'copyright', f.copyright, { help: '© and the current year are added automatically.' })}<div class="f"><span>Footer links</span><div id="fl"></div><button type="button" class="btn sm" id="addl">${I.plus}Add link</button></div>`);
    const fl = $('#fl', b); const ldraw = () => { fl.innerHTML = links.map((l, i) => `<div class="rowline"><label class="f"><span>Label</span><input type="text" data-l="${i}" data-lk="label" value="${esc(l.label)}"></label><label class="f"><span>Link</span><input type="text" data-l="${i}" data-lk="href" value="${esc(l.href)}"></label><button type="button" class="btn ghost danger" data-rml="${i}">${I.x}</button></div>`).join(''); $$('[data-l]', fl).forEach(i => i.oninput = () => links[i.dataset.l][i.dataset.lk] = i.value); $$('[data-rml]', fl).forEach(x => x.onclick = () => { links.splice(+x.dataset.rml, 1); ldraw(); }); };
    ldraw(); $('#addl', b).onclick = () => { links.push({ label: '', href: '' }); ldraw(); };
    save(async () => { const o = vals(b); await store.setSetting('footer', { tagline: o.tagline, cta_title: o.cta_title, cta_text: o.cta_text, copyright: o.copyright, links: links.filter(l => l.label && l.href) }); });
  } else if (kind === 'announce') {
    const mk = S.marketing || {}, a = mk.announcement || {};
    b.insertAdjacentHTML('beforeend', `${toggle('Show announcement bar', 'active', a.active)}${field('Message', 'text', a.text, { max: 90, ph: 'Now booking 2027 weddings — limited dates' })}<div class="grid2">${field('Link (optional)', 'link', a.link, { ph: 'contact.html' })}${field('Link label', 'link_label', a.link_label, { ph: 'Check your date' })}</div>`);
    save(async () => { const latest = await store.settings(); const m = { ...(latest.marketing || {}) }; m.announcement = vals(b); await store.setSetting('marketing', m); });
  }
}

/* FAQs and team as embeddable editors */
async function editFaqs(pp) {
  let faqs = await store.list('faqs');
  const fdraw = () => { pp.innerHTML = `<div class="toolbar"><span class="muted">${faqs.length} questions · drag to reorder</span><span class="sp"></span><button class="btn pri" id="nf">${I.plus}Add question</button></div><div class="stack" id="fq">${faqs.map(f => `<div class="card" data-id="${f.id}" style="cursor:pointer"><div class="card-b" style="display:flex;gap:12px;align-items:center"><span class="handle" style="position:static;box-shadow:none">${I.grip}</span><div style="flex:1"><b>${esc(f.q)}</b><p class="help">${esc(f.a).slice(0, 140)}</p></div>${f.published ? '' : '<span class="tag">Hidden</span>'}</div></div>`).join('')}</div>`;
    $('#nf', pp).onclick = () => efaq({ q: '', a: '', published: true, sort: faqs.length });
    $$('#fq [data-id]', pp).forEach(c => c.onclick = e => { if (!e.target.closest('.handle')) efaq(faqs.find(f => f.id === c.dataset.id)); });
    sortable($('#fq', pp), async ids => { await store.bulkSort('faqs', ids); faqs = await store.list('faqs'); }); };
  const efaq = f => drawer({ title: f.id ? 'Edit question' : 'New question', body: `<div>${field('Question', 'q', f.q)}${field('Answer', 'a', f.a, { rows: 5 })}${toggle('Published', 'published', f.published)}</div>`,
    onSave: async b => { const o = vals(b); if (!o.q || !o.a) { toast('Add a question and an answer', true); return false; } await store.upsert('faqs', { ...f, ...o }); faqs = await store.list('faqs'); fdraw(); toast('Saved'); },
    onDelete: f.id ? async () => { await store.remove('faqs', f.id); faqs = faqs.filter(x => x.id !== f.id); fdraw(); } : null });
  fdraw();
}
async function editTeam(pp) {
  let team = await store.list('team');
  const tdraw = () => { pp.innerHTML = `<div class="toolbar"><span class="muted">${team.filter(t => t.is_founder).length} founders · ${team.filter(t => !t.is_founder).length} team members · drag to reorder</span><span class="sp"></span><button class="btn pri" id="nt">${I.plus}Add person</button></div><div class="mgrid" id="tg">${team.map(t => `<div class="mcard" data-id="${t.id}"><span class="handle">${I.grip}</span>${t.is_founder ? '<span class="star">Founder</span>' : ''}<div class="ph" data-edit="${t.id}">${t.photo ? `<img src="${esc(thumb(t.photo))}" alt="">` : ''}</div><div class="bd"><b>${esc(t.name)}</b><small>${esc(t.role || '')}</small></div>${moveBtns}</div>`).join('')}</div>`;
    $('#nt', pp).onclick = () => eteam({ name: '', role: '', is_founder: false, sort: team.length });
    $$('[data-edit]', pp).forEach(c => c.onclick = () => eteam(team.find(t => t.id === c.dataset.edit)));
    sortable($('#tg', pp), async ids => { await store.bulkSort('team', ids); team = await store.list('team'); }); };
  const eteam = t => { const body = el(`<div>${field('Name', 'name', t.name)}${field('Role', 'role', t.role, { ph: 'Lead photographer' })}${field('Short bio', 'bio', t.bio, { rows: 3 })}<div id="ph"></div>${toggle('Show as founder (large card)', 'is_founder', t.is_founder)}</div>`);
    const ph = imageField('Photo', t.photo); $('#ph', body).appendChild(ph);
    drawer({ title: t.id ? t.name : 'Add person', body, onSave: async b => { const o = vals(b); if (!o.name) { toast('Add a name', true); return false; } await store.upsert('team', { ...t, ...o, photo: ph._value }); team = await store.list('team'); tdraw(); toast('Saved'); },
      onDelete: t.id ? async () => { await store.remove('team', t.id); team = team.filter(x => x.id !== t.id); tdraw(); } : null }); };
  tdraw();
}

/* Dashboard: what each website page shows right now (same rules the website uses) */
async function contentSummary() {
  const [S, D] = await Promise.all([store.settings(), loadContent()]);
  const lay = S.layout || {}, hv = k => lay[k] === false;
  const H = withDef('home', S), A = withDef('about', S), media = D.media || [];
  const P = (k, v, sec, hidden) => ({ k, v, sec, hidden });
  const films = pub(D.films), stories = pub(D.stories);
  return [
    { id: 'home', t: 'Home', type: 'donut', unit: 'items', parts: [
      P('Hero slides', (D.hero || []).filter(x => x.active !== false).length, 'hero'),
      P('Films', Math.min(6, films.filter(f => f.featured).length), 'films', hv('home.films')),
      P('Services', (H.services || []).length, 'services', hv('home.services')),
      P('Client stories', stories.length, 'clients', hv('home.clients'))] },
    { id: 'about', t: 'About Us', type: 'donut', unit: 'items', parts: [
      P('Founders', (D.team || []).filter(t => t.is_founder).length, 'team', hv('about.founders')),
      P('Team members', (D.team || []).filter(t => !t.is_founder).length, 'team', hv('about.team')),
      P('Approach pillars', (A.approach || []).length, 'approach', hv('about.approach')),
      P('Journey steps', (A.journey || []).length, 'journey', hv('about.journey'))] },
    { id: 'portfolio', t: 'Portfolio', type: 'bars', total: media.length, unit: 'photos', parts: PCATS.map(([c, t]) => P(t, media.filter(m => (m.categories || []).includes(c)).length, 'photos')) },
    { id: 'films', t: 'Films', type: 'ring', total: films.length, unit: 'published', done: films.filter(f => f.youtube_id).length, doneLabel: 'have a YouTube video',
      notes: [[films.filter(f => f.featured).length + ' on home page', true], [((D.films || []).length - films.length) + ' hidden', (D.films || []).length === films.length]] },
    { id: 'clients', t: 'Clients', type: 'donut', unit: 'stories', parts: [P('Published', stories.length, 'stories'), P('Drafts', (D.stories || []).length - stories.length, 'stories')],
      notes: [[stories.reduce((n, x) => n + (x.gallery || []).length, 0) + ' gallery photos', true], [stories.filter(x => x.youtube_id).length + ' with a film', true]] },
    { id: 'contact', t: 'Contact Us', type: 'ring', total: 4, unit: 'setup', done: [pub(D.faqs).length, (S.contact || {}).whatsapp, (S.contact || {}).phone, (S.contact || {}).email].filter(Boolean).length, doneLabel: 'contact items set up',
      notes: [[pub(D.faqs).length + ' FAQs', pub(D.faqs).length > 0], [(S.contact || {}).whatsapp ? 'WhatsApp on' : 'WhatsApp not set', !!(S.contact || {}).whatsapp], [(S.contact || {}).phone ? 'Phone shown' : 'No phone yet', !!(S.contact || {}).phone]] },
  ];
}
const PAL = ['#7d1430', '#b48d57', '#544a44', '#d49aab', '#8a6a3f'];
function donutSVG(parts, centre, sub) {
  const r = 46, C = 2 * Math.PI * r, tot = parts.reduce((s, p) => s + p.v, 0); let off = 0;
  const segs = tot ? parts.map((p, i) => { if (!p.v) return ''; const len = p.v / tot * C, gap = parts.filter(x => x.v).length > 1 ? 2 : 0;
    const seg = `<circle r="${r}" cx="60" cy="60" fill="none" stroke="${p.hidden ? '#d8d0c6' : PAL[i % PAL.length]}" stroke-width="14" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-off}" style="--len:${len}"><title>${esc(p.k)}: ${p.v}</title></circle>`; off += len; return seg; }).join('') : '';
  return `<svg class="donut" viewBox="0 0 120 120" role="img" aria-label="${esc(parts.map(p => p.k + ' ' + p.v).join(', '))}"><circle r="${r}" cx="60" cy="60" fill="none" stroke="#f1ece5" stroke-width="14"/><g transform="rotate(-90 60 60)">${segs}</g><text x="60" y="58" text-anchor="middle" class="dn">${centre}</text><text x="60" y="76" text-anchor="middle" class="ds">${esc(sub)}</text></svg>`;
}
function contentCard(p) {
  let chart = '', legend = '';
  if (p.type === 'donut') {
    const tot = p.parts.reduce((s, x) => s + x.v, 0);
    chart = donutSVG(p.parts, tot, p.unit);
    legend = `<ul class="lg">${p.parts.map((x, i) => `<li${x.hidden ? ' class="off"' : ''}><i style="background:${x.hidden ? '#d8d0c6' : PAL[i % PAL.length]}"></i><span>${esc(x.k)}${x.hidden ? ' <em>hidden</em>' : ''}</span><b>${x.v}</b></li>`).join('')}</ul>`;
  } else if (p.type === 'ring') {
    const pct = p.total ? p.done / p.total : 0;
    chart = donutSVG([{ k: p.doneLabel, v: p.done }, { k: 'Remaining', v: Math.max(0, p.total - p.done), hidden: true }], p.id === 'contact' ? `${p.done}/${p.total}` : p.total, p.unit);
    legend = `<div class="ringlab"><b>${Math.round(pct * 100)}%</b><span>${esc(p.doneLabel)}</span></div>`;
  } else {
    const max = Math.max(1, ...p.parts.map(x => x.v));
    chart = `<div class="bigtot"><b>${p.total}</b><span>${esc(p.unit)}</span></div>`;
    legend = `<div class="vbars">${p.parts.map((x, i) => `<div class="vb" title="${esc(x.k)}: ${x.v}"><b>${x.v}</b><div class="col"><i style="height:${x.v / max * 100}%;background:${PAL[i % PAL.length]}"></i></div><span>${esc(x.k)}</span></div>`).join('')}</div>`;
  }
  const notes = (p.notes || []).map(([t, ok]) => `<span class="nt ${ok ? 'ok' : 'warn'}">${esc(t)}</span>`).join('');
  return `<a class="wc wc-${p.type}" href="#/${p.id}"><div class="wc-h"><b>${esc(p.t)}</b><span class="go">Edit →</span></div><div class="wc-b">${chart}${legend}</div>${notes ? `<div class="nts">${notes}</div>` : ''}</a>`;
}
function overviewBars(rows) {
  const tot = r => r.type === 'bars' || r.type === 'ring' ? (r.id === 'contact' ? r.notes[0][0].split(' ')[0] * 1 : r.total) : r.parts.reduce((s, x) => s + x.v, 0);
  const data = rows.map(r => ({ k: r.t, v: tot(r) })), max = Math.max(1, ...data.map(d => d.v));
  return `<div class="ov">${data.map((d, i) => `<div class="ovr"><span>${esc(d.k)}</span><div class="tr"><i style="width:${d.v / max * 100}%;background:${PAL[i % 2 ? 1 : 0]}"></i></div><b>${d.v}</b></div>`).join('')}</div>`;
}

/* ================= MARKETING ================= */
async function viewMarketing(v) {
  const S = await store.settings(); const mk = S.marketing || {}, seo = S.seo || {}, ann = mk.announcement || {};
  const leads = cache.leads || await store.list('leads');
  const bySrc = {}; leads.forEach(l => { const s = srcOf(l); bySrc[s] = bySrc[s] || { n: 0, b: 0, v: 0 }; bySrc[s].n++; if (l.status === 'booked') { bySrc[s].b++; bySrc[s].v += +l.value || 0; } });
  const ok = (re, x) => x && re.test(x);
  const checks = { ga4: /^G-[A-Z0-9]{6,}$/, gtm: /^GTM-[A-Z0-9]{4,}$/, meta_pixel: /^\d{10,20}$/, gads_id: /^AW-\d{6,}$/ };
  const dot = (k) => { const x = mk[k]; return !x ? '<span class="status-dot" style="--c:var(--line-2)">Not set</span>' : ok(checks[k], x) ? '<span class="status-dot" style="--c:var(--ok)">Active</span>' : '<span class="status-dot" style="--c:var(--bad)">Check format</span>'; };
  const pages = [['index', 'Home', ''], ['about', 'About', 'about'], ['portfolio', 'Portfolio', 'portfolio'], ['films', 'Films', 'films'], ['clients', 'Clients', 'clients'], ['contact', 'Contact', 'contact']];
  v.innerHTML = `<div class="mk-grid">
   <div class="card"><div class="card-h"><h3>Tracking &amp; ads</h3></div><div class="card-b" id="trk">
     <div class="grid2"><div>${field('Google Analytics 4', 'ga4', mk.ga4, { ph: 'G-XXXXXXXXXX' })}${dot('ga4')}</div><div>${field('Google Tag Manager', 'gtm', mk.gtm, { ph: 'GTM-XXXXXXX' })}${dot('gtm')}</div>
     <div>${field('Meta (Facebook/Instagram) Pixel', 'meta_pixel', mk.meta_pixel, { ph: '123456789012345' })}${dot('meta_pixel')}</div><div>${field('Google Ads ID', 'gads_id', mk.gads_id, { ph: 'AW-123456789' })}${dot('gads_id')}</div></div>
     ${field('Google Ads conversion label', 'gads_label', mk.gads_label, { ph: 'AbCdEfGhIj', help: 'Fires on every successful enquiry. GA4 gets a <code>generate_lead</code> event and Meta Pixel a <code>Lead</code> event automatically.' })}
     ${toggle('Floating WhatsApp button on website', 'whatsapp_button', mk.whatsapp_button !== false)}<p class="help">Needs a WhatsApp number in Pages &amp; footer → Contact details.</p>
     <button class="btn pri" id="savetrk" style="margin-top:12px">Save tracking</button></div></div>
   <div class="card"><div class="card-h"><h3>Announcement bar</h3></div><div class="card-b" id="annf">
     <div class="ann-preview" id="annp"></div>${toggle('Show on website', 'active', ann.active)}${field('Message', 'text', ann.text, { max: 90 })}<div class="grid2">${field('Link', 'link', ann.link, { ph: 'contact.html' })}${field('Link label', 'link_label', ann.link_label)}</div><button class="btn pri" id="saveann">Save announcement</button></div></div>
   <div class="card"><div class="card-h"><h3>Campaign link builder</h3></div><div class="card-b" id="utm">
     <p class="help" style="margin-top:0">Tag links you share in ads, Instagram bio, WhatsApp broadcasts or QR codes. Every enquiry from them shows its source in the CRM.</p>
     <div class="grid2">${select('Page', 'page', '', pages.map(p => [p[2] ? p[2] + '.html' : '', p[1]]))}${select('Source', 'utm_source', 'instagram', [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['google', 'Google'], ['whatsapp', 'WhatsApp'], ['youtube', 'YouTube'], ['weddingwire', 'WeddingWire'], ['qr', 'QR code / print'], ['email', 'Email']])}
     ${select('Medium', 'utm_medium', 'social', [['social', 'Organic social'], ['paid_social', 'Paid social'], ['cpc', 'Search ads (CPC)'], ['referral', 'Referral'], ['broadcast', 'Broadcast'], ['print', 'Print'], ['email', 'Email']])}${field('Campaign name', 'utm_campaign', 'wedding-season-2027')}</div>${field('Content / ad variant (optional)', 'utm_content', '')}
     <div class="copyline"><input type="text" id="utmout" readonly><button class="btn" id="cpy">${I.copy}Copy</button></div></div></div>
   <div class="card"><div class="card-h"><h3>Lead sources performance</h3></div><div class="card-b"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Source</th><th>Leads</th><th>Booked</th><th>Conv.</th><th>Booked value</th></tr></thead><tbody>${Object.entries(bySrc).sort((a, b) => b[1].n - a[1].n).map(([k, s]) => `<tr style="cursor:default"><td><b>${esc(k)}</b></td><td>${s.n}</td><td>${s.b}</td><td>${Math.round(s.b / s.n * 100)}%</td><td>${inr(s.v)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No enquiries yet.</td></tr>'}</tbody></table></div></div></div>
  </div>
  <h3 class="section-title">SEO — search titles &amp; descriptions</h3><p class="help" style="margin-top:-6px">Leave blank to keep the built-in text. Titles ≈ 60 characters, descriptions ≈ 155.</p>
  <div class="mk-grid" id="seo">${pages.map(([k, t]) => `<div class="card"><div class="card-h"><h3>${t}</h3></div><div class="card-b">${field('Title', 'title_' + k, (seo[k] || {}).title, { max: 60 })}${field('Description', 'desc_' + k, (seo[k] || {}).description, { rows: 2, max: 160 })}<div class="serp" data-serp="${k}"></div></div></div>`).join('')}</div>
  <div style="margin-top:16px"><button class="btn pri" id="saveseo">Save SEO</button></div>`;
  liveCounts(v);
  const site = location.origin + '/';
  $('#savetrk', v).onclick = async () => { const o = vals($('#trk', v)); ['ga4', 'gtm', 'gads_id'].forEach(k => o[k] = (o[k] || '').toUpperCase()); try { const cur = (await store.settings()).marketing || {}; await store.setSetting('marketing', { ...cur, ...o }); toast('Tracking saved'); viewMarketing(v); } catch (e) { fail(e); } };
  const annDraw = () => { const o = vals($('#annf', v)); $('#annp', v).innerHTML = o.active ? `${esc(o.text)}${o.link ? `<a>${esc(o.link_label || 'Learn more')} →</a>` : ''}` : '<span style="opacity:.6">Hidden</span>'; };
  $('#annf', v).addEventListener('input', annDraw); annDraw();
  $('#saveann', v).onclick = async () => { const o = vals($('#annf', v)); try { const cur = (await store.settings()).marketing || {}; await store.setSetting('marketing', { ...cur, announcement: o }); toast('Announcement saved'); } catch (e) { fail(e); } };
  const utm = () => { const o = vals($('#utm', v)); const u = new URL(o.page || '', site); ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => o[k] && u.searchParams.set(k, slugify(o[k]))); $('#utmout', v).value = u.toString(); };
  $('#utm', v).addEventListener('input', utm); $('#utm', v).addEventListener('change', utm); utm();
  $('#cpy', v).onclick = () => copy($('#utmout', v).value);
  const serp = () => pages.forEach(([k, t, p]) => { const o = vals($('#seo', v)); $(`[data-serp="${k}"]`, v).innerHTML = `<div class="u">${esc(site + (p ? p : ''))}</div><div class="t">${esc(o['title_' + k] || t + " | Million's Photography & Films")}</div><div class="d">${esc(o['desc_' + k] || 'Built-in description')}</div>`; });
  $('#seo', v).addEventListener('input', serp); serp();
  $('#saveseo', v).onclick = async () => { const o = vals($('#seo', v)); const out = {}; pages.forEach(([k]) => out[k] = { title: o['title_' + k], description: o['desc_' + k] }); try { await store.setSetting('seo', out); toast('SEO saved'); } catch (e) { fail(e); } };
}

/* ================= SETTINGS ================= */
const ROLE_LABEL = { owner: 'Owner', admin: 'Admin', editor: 'Editor' };
async function viewSettings(v) {
  const sup = isSupabase(), me = session.role;
  const [staff, invites, S, activity, notif] = await Promise.all([store.staff(), store.invites().catch(() => []), store.settings(), store.activity().catch(() => []), store.notifyStatus().catch(() => [])]);
  const nset = S.notifications || { emails: [], autoreply: true };
  const lastN = notif[0];
  const emailState = !sup ? ['var(--line-2)', 'Needs Supabase'] : !lastN ? ['var(--warn)', 'No enquiries yet to test with'] : /not configured/.test(lastN.detail || '') ? ['var(--warn)', 'Email service not connected yet'] : lastN.studio_sent ? ['var(--ok)', 'Working — last alert sent ' + fmtAgo(lastN.at)] : ['var(--bad)', 'Last alert failed: ' + (lastN.detail || '')];
  v.innerHTML = `<div class="mk-grid">
    <div class="card"><div class="card-h"><h3>Your account</h3></div><div class="card-b"><dl class="kv"><dt>Signed in as</dt><dd>${esc(session.user.email)}</dd><dt>Role</dt><dd>${esc(ROLE_LABEL[me] || me || '—')}</dd></dl>
      ${sup ? `<label class="f"><span>New password</span><span class="pw"><input type="password" id="np" minlength="8" autocomplete="new-password"><button type="button" class="eye" aria-label="Show password" aria-pressed="false"><svg class="i-show" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="i-hide" viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.4 10.4 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.1M6.6 6.6A17.4 17.4 0 002 12s3.6 7 10 7a9.8 9.8 0 005.4-1.6"/></svg></button></span></label><button class="btn" id="cp">Change password</button>` : ''}
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn danger" id="so">Sign out</button>${'Notification' in window && sup ? `<button class="btn" id="bn">${Notification.permission === 'granted' ? 'Browser alerts on ✓' : 'Turn on browser alerts'}</button>` : ''}</div></div></div>

    <div class="card"><div class="card-h"><h3>Team</h3><span class="sp"></span><span class="muted" style="font-size:13px">${staff.length} member${staff.length === 1 ? '' : 's'}</span></div><div class="card-b">
      <ul class="list">${staff.map(m => `<li><span class="avatar" style="width:32px;height:32px;font-size:13px">${esc((m.email || '?')[0].toUpperCase())}</span><div class="t"><b>${esc(m.email)}${m.user_id === session.user.id ? ' <span class="tag">you</span>' : ''}</b><small>Joined ${fmtDate(m.created_at)}</small></div>
        ${me === 'owner' && m.user_id !== session.user.id ? `<select data-role="${m.user_id}" style="width:auto;height:34px;font-size:13px">${['owner', 'admin', 'editor'].map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${ROLE_LABEL[r]}</option>`).join('')}</select><button class="btn sm ghost danger" data-rmstaff="${m.user_id}" title="Remove">${I.x}</button>` : `<span class="tag">${ROLE_LABEL[m.role] || m.role}</span>`}</li>`).join('')}
      ${invites.map(i => `<li><span class="avatar" style="width:32px;height:32px;font-size:13px;background:var(--line-2)">✉</span><div class="t"><b>${esc(i.email)}</b><small>Invited as ${ROLE_LABEL[i.role]} · waiting for them to create an account</small></div>${['owner', 'admin'].includes(me) ? `<button class="btn sm ghost danger" data-rminv="${esc(i.email)}">Cancel</button>` : ''}</li>`).join('')}</ul>
      ${sup && ['owner', 'admin'].includes(me) ? `<div class="rowline" style="margin-top:14px"><label class="f"><span>Invite by email</span><input type="email" id="invemail" placeholder="name@example.com"></label><label class="f"><span>Role</span><select id="invrole"><option value="editor">Editor — content &amp; enquiries</option><option value="admin">Admin — also team &amp; deleting</option>${me === 'owner' ? '<option value="owner">Owner — full control</option>' : ''}</select></label><button class="btn pri" id="inv">Invite</button></div><p class="help">They create an account at <code>${esc(location.origin)}/admin</code> with that email, confirm it, and they're in.</p>` : ''}
    </div></div>

    <div class="card"><div class="card-h"><h3>Enquiry email alerts</h3><span class="sp"></span><span class="status-dot" style="--c:${emailState[0]}">${esc(emailState[1])}</span></div><div class="card-b" id="nf">
      ${field('Send new-enquiry alerts to', 'emails', (nset.emails || []).join(', '), { ph: 'studio@example.com, owner@example.com', help: 'Comma-separated. Each alert includes all details, a WhatsApp reply link and an "Open in CRM" button.' })}
      ${toggle('Send couples an instant "thank you" email with their reference number', 'autoreply', nset.autoreply !== false)}
      <button class="btn pri" id="savenf" ${sup ? '' : 'disabled'}>Save alert settings</button>
      <p class="help" style="margin-top:12px">Alerts are sent by the <code>notify-lead</code> function through Resend. Until a Resend API key is added in Supabase → Edge Functions → Secrets (<code>RESEND_API_KEY</code>), enquiries are still saved and appear here live — just without email.</p></div></div>

    <div class="card"><div class="card-h"><h3>Database &amp; backup</h3><span class="sp"></span>${sup ? '<span class="status-dot" style="--c:var(--ok)">Supabase connected</span>' : '<span class="status-dot" style="--c:var(--warn)">Demo mode</span>'}</div><div class="card-b">
      <p class="help" style="margin-top:0">${sup ? 'Content, enquiries and uploads are stored in Supabase (photos and videos in the <code>media</code> bucket). Every change is recorded in the activity log.' : 'Everything is saved only in this browser.'}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="bk">${I.dl}Download backup (JSON)</button>${sup && me === 'owner' ? '<button class="btn" id="imp">Import missing website content</button>' : ''}${sup ? '' : '<button class="btn danger" id="rs">Reset demo data</button>'}</div></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Activity log</h3><span class="sp"></span><span class="muted" style="font-size:13px">Latest ${activity.length}</span></div><div class="card-b">
    ${activity.length ? `<ul class="list">${activity.map(a => `<li><div class="t"><b>${esc(a.summary || a.table_name)}</b><small>${esc({ insert: 'Added', update: 'Updated', delete: 'Deleted', join: 'Joined' }[a.action] || a.action)} · ${esc((a.table_name || '').replace('_', ' '))} · ${esc(a.email || 'system')}</small></div><small class="muted">${fmtAgo(a.at)}</small></li>`).join('')}</ul>` : `<p class="muted">${sup ? 'No activity yet.' : 'The activity log is available once Supabase is connected.'}</p>`}
  </div></div>`;
  $('#so', v).onclick = async () => { await store.signOut(); location.hash = ''; location.reload(); };
  $('#bk', v).onclick = async () => { const d = await store.exportAll(); download(`mpf-backup-${today()}.json`, JSON.stringify(d, null, 2), 'application/json'); };
  const rs = $('#rs', v); if (rs) rs.onclick = async () => { if (await confirmBox('Reset demo data?', 'All demo edits and test enquiries in this browser will be removed.', 'Reset')) { await store.reset(); toast('Demo data reset'); location.reload(); } };
  const cp = $('#cp', v); if (cp) cp.onclick = async () => { const p = $('#np', v).value; if (p.length < 8) return toast('Use at least 8 characters', true); try { await store.updatePassword(p); toast('Password changed'); } catch (e) { fail(e); } };
  const bn = $('#bn', v); if (bn) bn.onclick = async () => { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Browser alerts on — you\'ll get a pop-up for every new enquiry while the admin is open' : 'Browser alerts were blocked'); viewSettings(v); };
  const inv = $('#inv', v); if (inv) inv.onclick = async () => { const em = $('#invemail', v).value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast('Enter a valid email', true); try { await store.invite(em, $('#invrole', v).value); toast('Invited ' + em); viewSettings(v); } catch (e) { fail(e); } };
  $$('[data-rminv]', v).forEach(b => b.onclick = async () => { try { await store.revokeInvite(b.dataset.rminv); toast('Invite cancelled'); viewSettings(v); } catch (e) { fail(e); } });
  $$('[data-role]', v).forEach(sel => sel.onchange = async () => { try { await store.setStaffRole(sel.dataset.role, sel.value); toast('Role updated'); } catch (e) { fail(e); viewSettings(v); } });
  $$('[data-rmstaff]', v).forEach(b => b.onclick = async () => { if (await confirmBox('Remove this person?', 'They will lose access to the admin immediately.', 'Remove')) { try { await store.removeStaff(b.dataset.rmstaff); toast('Removed'); viewSettings(v); } catch (e) { fail(e); } } });
  const snf = $('#savenf', v); if (snf) snf.onclick = async () => { const o = vals($('#nf', v)); const emails = o.emails.split(/[,;\s]+/).map(x => x.trim().toLowerCase()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)); try { await store.setSetting('notifications', { emails, autoreply: o.autoreply }); toast('Alert settings saved'); } catch (e) { fail(e); } };
  const imp = $('#imp', v); if (imp) imp.onclick = () => importContent(imp);
}

/* ================= boot ================= */
async function showApp() {
  $('#login').hidden = true; $('#app').hidden = false;
  const name = session.user.email || 'admin';
  $('#user').innerHTML = `<span class="who">${esc(name)}</span><span class="avatar">${esc(name[0].toUpperCase())}</span>`;
  const mb = $('#mode-badge'); mb.textContent = store.mode === 'supabase' ? 'Live · Supabase' : 'Demo mode'; mb.style.setProperty('--c', store.mode === 'supabase' ? '#7fbf95' : '#e0a85a');
  await refreshBadge();
  window.addEventListener('hashchange', route); route();
  store.onNewLead(l => {
    toast(`New enquiry: ${l.name}${l.partner ? ' & ' + l.partner : ''}${l.ref ? ' · ' + l.ref : ''}`);
    try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification('New enquiry — MPF', { body: `${l.name}${l.partner ? ' & ' + l.partner : ''} · ${l.event_type || ''}`, icon: '/assets/favicon.svg' }).onclick = () => { window.focus(); location.hash = '#/leads/' + l.id; }; } catch (e) {}
    refreshBadge(); const k = (location.hash.slice(2) || 'dashboard').split('/')[0]; if (k === 'dashboard' || (k === 'leads' && !$('#drawer').classList.contains('open'))) route();
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.pw .eye'); if (!b) return;
  const inp = b.parentElement.querySelector('input'), show = inp.type === 'password';
  inp.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  inp.focus({ preventScroll: true }); const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (x) {}
});
async function boot() {
  store = await getStore();
  $$('[data-demo]').forEach(x => x.hidden = store.mode !== 'local');
  $('#burger').onclick = () => document.body.classList.toggle('nav-open');
  $('#scrim').onclick = () => document.body.classList.remove('nav-open');
  const gs = $('#global-search'); gs.addEventListener('input', debounce(() => { leadState.q = gs.value; if (!location.hash.startsWith('#/leads')) location.hash = '#/leads'; else route(); }, 300));
  try { session = await store.session(); } catch (e) { session = null; }
  $('#boot').classList.add('gone'); setTimeout(() => $('#boot').remove(), 500);
  if (session && session.role) return showApp();
  $('#login').hidden = false;
  if (session && !session.role) { $('.form-err').innerHTML = `Signed in as <b>${esc(session.user.email)}</b>, but this email hasn't been invited to the studio team yet. Ask the owner to invite it, then sign in again. <button type="button" class="link-btn" id="so2">Sign out</button>`; $('#so2').onclick = async () => { await store.signOut(); location.reload(); }; }
  let mode = 'in';
  const setMode = m => { mode = m; $('#login-form h1').textContent = m === 'up' ? 'Create account' : 'Studio Admin'; $('#login-form h1 + .muted').textContent = m === 'up' ? 'Use the email you were invited with. You\'ll get a link to confirm it.' : 'Sign in to manage enquiries, galleries, films and the website.'; $('#login-form button[type=submit]').textContent = m === 'up' ? 'Create account' : 'Sign in'; $('#toggle-mode').innerHTML = m === 'up' ? 'Already have an account? <u>Sign in</u>' : 'Invited to the team? <u>Create your account</u>'; $('[name=password]').autocomplete = m === 'up' ? 'new-password' : 'current-password'; $('#forgot').hidden = m === 'up'; };
  if (store.mode === 'supabase') { const t = el('<button class="link-btn" type="button" id="toggle-mode" style="display:block"></button>'); $('#forgot').after(t); t.onclick = () => setMode(mode === 'in' ? 'up' : 'in'); setMode('in'); }
  const f = $('#login-form');
  f.onsubmit = async e => {
    e.preventDefault(); const o = vals(f), err = $('.form-err', f), btn = $('button[type=submit]', f); err.textContent = ''; btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      if (mode === 'up') {
        if (o.password.length < 8) throw new Error('Use a password of at least 8 characters.');
        const r = await store.signUp(o.email, o.password);
        if (r.needsConfirm) { err.style.color = 'var(--ok)'; err.textContent = `Almost done — we've emailed a confirmation link to ${o.email}. Click it, then sign in here.`; setMode('in'); return; }
        session = await store.session();
      } else session = await store.signIn(o.email, o.password);
      if (!session || !session.role) throw new Error(`Signed in, but ${o.email} hasn't been invited to the studio team yet. Ask the owner to invite it.`);
      showApp();
    }
    catch (x) { err.style.color = ''; err.textContent = /Email not confirmed/i.test(x.message) ? 'Please confirm your email first — check your inbox for the link.' : /Invalid login/i.test(x.message) ? 'Wrong email or password.' : x.message; }
    finally { btn.disabled = false; btn.textContent = mode === 'up' ? 'Create account' : 'Sign in'; }
  };
  $('#forgot').onclick = async () => { const em = $('[name=email]', f).value; if (!em) return $('.form-err', f).textContent = 'Enter your email above first.'; try { await store.resetPassword(em); toast('Reset link sent — check your inbox'); } catch (x) { $('.form-err', f).textContent = x.message; } };
}
boot();
