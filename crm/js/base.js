/* CRM Elevatus · base: utilidades, armazón, rutas, formularios */
(function () {
  const api = SPE.api;
  const C = window.CRM = { vistas: {}, S: null, ix: {} };

  /* ---------- íconos (trazo de línea) ---------- */
  const IC = {
    bandeja: 'M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    contactos: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
    pipeline: 'M4 3h4v18H4z M10 3h4v12h-4z M16 3h4v8h-4z',
    calendario: 'M4 5h16v16H4z M16 3v4 M8 3v4 M4 10h16',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    tareas: 'M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    rayo: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
    estrella: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
    subir: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
    bajar: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
    reportes: 'M3 3v18h18 M7 16v-5 M12 16V8 M17 16V6',
    dinero: 'M12 1v22 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    ajustes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    buscar: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35',
    mas: 'M12 5v14 M5 12h14',
    campana: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0',
    telefono: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
    correo: 'M4 4h16v16H4z M22 6l-10 7L2 6',
    lugar: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    x: 'M18 6 6 18 M6 6l12 12',
    menu: 'M3 6h18 M3 12h18 M3 18h18',
    der: 'M9 18l6-6-6-6', izq: 'M15 18l-6-6 6-6', abajo: 'M6 9l6 6 6-6',
    flecha: 'M5 12h14 M12 5l7 7-7 7',
    nota: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8',
    reloj: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
    etiqueta: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z M7 7h.01',
    enlace: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    traspaso: 'M17 1l4 4-4 4 M3 11V9a4 4 0 0 1 4-4h14 M7 23l-4-4 4-4 M21 13v2a4 4 0 0 1-4 4H3',
    imprimir: 'M6 9V2h12v7 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v8H6z',
    salir: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
    borrar: 'M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    editar: 'M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
    fijar: 'M12 17v5 M9 3h6l-1 7 4 4H6l4-4z',
    lista: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    filtro: 'M22 3H2l8 9.46V19l4 2v-8.54z',
    unir: 'M8 8h12v12H8z M4 16V4h12',
    ok: 'M20 6 9 17l-5-5',
    edificio: 'M3 21h18 M5 21V7l8-4v18 M19 21V11l-6-4 M9 9v.01 M9 12v.01 M9 15v.01 M9 18v.01',
    instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01',
    usuario: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    alerta: 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01',
    tablero: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
    archivo: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
    candado: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4'
  };
  C.icon = (n, t) => `<svg class="i" viewBox="0 0 24 24"${t ? ` style="width:${t}px;height:${t}px"` : ''}><path d="${IC[n] || IC.nota}"/></svg>`;

  /* ---------- utilidades ---------- */
  C.e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  C.dinero = v => v == null || v === '' || isNaN(v) ? '—' : '$' + Math.round(Number(v)).toLocaleString('en-US');
  C.dineroCorto = v => { v = Number(v) || 0; if (v >= 1e9) return '$' + (v / 1e9).toFixed(1).replace('.0', '') + 'B'; if (v >= 1e6) return '$' + (v / 1e6).toFixed(1).replace('.0', '') + 'M'; return C.dinero(v); };
  const MES = ['Jan', 'Feb', 'Tue', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  C.MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  C.fFecha = iso => { if (!iso) return '—'; const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); return MES[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== new Date().getFullYear() ? ', ' + d.getFullYear() : ''); };
  C.fHora = iso => { if (!iso) return ''; const d = new Date(iso); let h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m + ' ' + ap; };
  C.fFechaHora = iso => iso ? C.fFecha(iso) + ', ' + C.fHora(iso) : '—';
  C.fRel = iso => {
    if (!iso) return '—'; const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' d ago'; return C.fFecha(iso);
  };
  C.dias = iso => iso ? Math.floor((Date.now() - new Date(iso)) / 864e5) : 0;
  C.iniciales = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  C.hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  C.localInput = iso => { if (!iso) return ''; const d = new Date(iso); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  C.deInput = v => v ? new Date(v).toISOString() : null;
  C.tel10 = t => String(t || '').replace(/\D/g, '').slice(-10);
  C.wa = (t, texto) => { const d = String(t || '').replace(/\D/g, ''); if (d.length < 10) return null; return 'https://wa.me/' + (d.length === 10 ? '1' + d : d) + (texto ? '?text=' + encodeURIComponent(texto) : ''); };
  C.csv = (nombre, filas) => {
    const t = filas.map(f => f.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv;charset=utf-8' })); a.download = nombre; a.click();
  };

  /* ---------- catálogos ---------- */
  C.ETAPAS = SPE.ETAPAS;
  const ETAPA_BASE = { nuevo: ['New lead', 10], contactado: ['Contacted', 20], cita: ['Inspection scheduled', 40], visita: ['Estimate sent', 60], cerrado: ['Job won', 100] };
  C.etapaNom = k => (C.ajuste().etapas && C.ajuste().etapas[k] && C.ajuste().etapas[k].nombre) || (ETAPA_BASE[k] || [k || '—'])[0];
  C.etapaProb = k => { const a = C.ajuste().etapas; return Number(a && a[k] && a[k].prob != null ? a[k].prob : (ETAPA_BASE[k] || [0, 0])[1]); };
  C.chipEtapa = k => `<span class="chip e-${C.e(k)}"><span class="bola"></span>${C.e(C.etapaNom(k))}</span>`;
  C.AREAS = ['Sales', 'Estimating', 'Insurance', 'Production', 'Management'];
  C.ROLES = { administrador: 'Admin', coordinador: 'Team lead', asesor: 'Sales rep' };
  C.ESTADOS = { abierta: 'Open', ganada: 'Won', perdida: 'Lost', abandonada: 'Abandoned' };
  C.chipEstado = s => `<span class="chip ${s === 'ganada' ? 'ok' : s === 'perdida' ? 'bad' : s === 'abandonada' ? 'warn' : ''}">${C.ESTADOS[s] || 'Open'}</span>`;
  C.TEMP = { caliente: 'Hot', tibio: 'Warm', frio: 'Cold' };
  C.chipTemp = t => t ? `<span class="chip t-${C.e(t)}">${C.TEMP[t] || C.e(t)}</span>` : '';
  C.TAREA_TIPOS = { llamar: 'Call', whatsapp: 'WhatsApp', cotizacion: 'Send estimate', visita: 'Inspection', tramite: 'Insurance claim', otro: 'Other' };
  C.CITA_TIPOS = { visita: 'Roof inspection', llamada: 'Call', reunion: 'Meeting', instalacion: 'Install' };
  C.CITA_ESTADOS = { programada: 'Scheduled', confirmada: 'Confirmed', asistio: 'Showed up', no_asistio: 'No-show', reprogramada: 'Rescheduled', cancelada: 'Cancelled' };
  C.chipCita = s => `<span class="chip ${s === 'asistio' ? 'ok' : s === 'no_asistio' || s === 'cancelada' ? 'bad' : s === 'confirmada' ? 'e-nuevo' : ''}">${C.CITA_ESTADOS[s] || s}</span>`;
  C.solCorta = s => s ? String(s) : '—';
  C.fuente = l => (l.tracking && l.tracking.utm_campaign) ? l.tracking.utm_campaign : (l.fuente || '—');
  C.canalFuente = l => { const f = (l.fuente || '').toLowerCase(); if (l.tracking && l.tracking.utm_source) return 'Meta Ads'; if (/bot/.test(f)) return 'WhatsApp'; if (/import/.test(f)) return 'Import'; if (/instagram/.test(f)) return 'Instagram'; if (/manual/.test(f)) return 'Manual'; return l.fuente || 'Form'; };

  /* ---------- estado e índices ---------- */
  C.yo = () => C.S.yo;
  C.esAdmin = () => C.S.yo.rol === 'administrador';
  C.esCoord = () => C.S.yo.rol !== 'asesor';
  C.usuario = id => C.S.usuarios.find(u => u.id === id);
  C.nomUsuario = id => { const u = C.usuario(id); return u ? u.nombre : (id ? 'User' : 'Unassigned'); };
  C.lead = id => C.ix.lead[id];
  C.col = c => C.ix.col[c] || [];
  C.deLead = (c, id) => (C.ix.porLead[id] && C.ix.porLead[id][c]) || [];
  C.ajuste = () => (C.ix && C.ix.col && C.ix.col.ajuste && C.ix.col.ajuste[0]) || {};
  function indexar() {
    const ix = { lead: {}, col: {}, porLead: {} };
    C.S.leads.forEach(l => { ix.lead[l.id] = l; l.etiquetas = l.etiquetas || []; l.proyecto = l.proyecto || {}; });
    C.S.reg.forEach(r => {
      (ix.col[r.col] = ix.col[r.col] || []).push(r);
      if (r.lead) { const p = ix.porLead[r.lead] = ix.porLead[r.lead] || {}; (p[r.col] = p[r.col] || []).push(r); }
    });
    C.ix = ix;
  }
  C.cargar = async () => { C.S = await api.estado(); indexar(); };
  C.recargar = async () => { await C.cargar(); C.pintarLateral(); C.render(); };
  async function hacer(fn, ok) {
    try { const r = await fn(); await C.cargar(); C.pintarLateral(); C.render(); if (ok) C.avisar(ok); return r; }
    catch (e) { if (String(e.message).includes('sesion')) return C.salirSesion(); C.avisar(traducirError(e), true); throw e; }
  }
  function traducirError(e) {
    const m = String(e && e.message || e);
    if (m.includes('permiso')) return 'You don\'t have permission for this.';
    if (m.includes('credenciales')) return 'Wrong username or PIN.';
    if (m.includes('bloqueado')) return 'Too many attempts. Wait a few minutes and try again.';
    if (m.includes('pin')) return 'The PIN must be 4 to 8 digits and can\'t be 2026.';
    if (m.includes('duplicate') || m.includes('unique')) return 'That username already exists.';
    if (m.includes('No connection')) return 'No connection. Check your internet and try again.';
    return 'Could not save: ' + m.slice(0, 120);
  }
  C.guardarLead = (id, campos, ok) => hacer(() => api.lead(id, campos), ok);
  C.guardarReg = (id, col, lead, datos, ok) => hacer(() => api.reg(id, col, lead, datos), ok);
  C.borrarReg = (id, ok) => hacer(() => api.borrar(id), ok);
  C.guardarUsuario = (id, d, ok) => hacer(() => api.usuario(id, d), ok);
  C.importar = (filas, etq) => hacer(() => api.importar(filas, etq));
  C.fusionar = (a, b) => hacer(() => api.fusionar(a, b), 'Records merged');
  C.evento = (lead, datos) => api.reg(null, 'evento', lead, datos);
  C.notificar = (usuario, lead, texto) => usuario && usuario !== C.yo().id ? api.reg(null, 'notificacion', lead, { usuario, texto, leida: false }) : null;

  /* ---------- avisos, diálogos, menús ---------- */
  C.avisar = (t, error) => {
    document.querySelectorAll('.aviso').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'aviso' + (error ? ' error' : ''); d.textContent = t; document.body.appendChild(d);
    setTimeout(() => d.remove(), error ? 5000 : 2600);
  };
  C.dialogo = (titulo, html, opts = {}) => {
    const d = document.createElement('dialog'); d.className = 'dlg' + (opts.ancho ? ' ancho' : '');
    d.innerHTML = `<form method="dialog" novalidate><div class="dh"><h2>${C.e(titulo)}</h2><button type="button" class="icono-btn" data-cerrar aria-label="Close">${C.icon('x')}</button></div>
      <div class="db">${html}</div>${opts.sinPie ? '' : `<div class="df">${opts.izq || ''}<span style="flex:1"></span><button type="button" class="btn" data-cerrar>${opts.cancelar || 'Cancel'}</button>
      ${opts.ok === false ? '' : `<button type="submit" class="btn ${opts.peligro ? 'peligro lleno' : 'primario'}">${opts.ok || 'Save'}</button>`}</div>`}</form>`;
    document.body.appendChild(d);
    const cerrar = () => { d.close(); d.remove(); };
    d.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = cerrar);
    d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    d.querySelector('form').onsubmit = async ev => {
      ev.preventDefault(); if (!opts.alGuardar) return cerrar();
      const f = ev.target; const req = [...f.querySelectorAll('[required]')].find(x => !String(x.value).trim());
      if (req) { req.focus(); req.style.borderColor = 'var(--bad)'; C.avisar('Fill in the required fields', true); return; }
      const datos = Object.fromEntries(new FormData(f).entries());
      const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
      try { const r = await opts.alGuardar(datos, d); if (r !== false) cerrar(); } catch (e) { console.error(e); } finally { if (btn) btn.disabled = false; }
    };
    d.cerrar = cerrar; d.showModal();
    if (opts.alMontar) opts.alMontar(d);
    const pri = d.querySelector('.db input:not([type=hidden]),.db textarea,.db select'); if (pri && !opts.sinFoco) pri.focus();
    return d;
  };
  C.confirmar = (titulo, texto, ok = 'Confirm', peligro) => new Promise(res => {
    const d = C.dialogo(titulo, `<p style="margin:0">${texto}</p>`, { ok, peligro, alGuardar: () => res(true) });
    d.addEventListener('close', () => res(false));
  });
  C.menuFlot = (ancla, items) => {
    document.querySelectorAll('.menu-flot').forEach(x => x.remove());
    const m = document.createElement('div'); m.className = 'menu-flot';
    m.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}">${it.icono ? C.icon(it.icono, 16) : ''}${C.e(it.texto)}</button>`).join('');
    document.body.appendChild(m);
    const r = ancla.getBoundingClientRect(); const w = m.offsetWidth;
    m.style.top = (r.bottom + scrollY + 6) + 'px'; m.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; m.remove(); items[b.dataset.i].accion(); };
    setTimeout(() => document.addEventListener('click', function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', f); } }), 0);
  };
  C.opciones = (obj, sel, vacio) => (vacio != null ? `<option value="">${C.e(vacio)}</option>` : '') +
    (Array.isArray(obj) ? obj.map(v => [v, v]) : Object.entries(obj)).map(([v, t]) => `<option value="${C.e(v)}"${String(v) === String(sel == null ? '' : sel) ? ' selected' : ''}>${C.e(t)}</option>`).join('');
  C.opcUsuarios = (sel, vacio = 'Unassigned', area) => C.opciones(Object.fromEntries(C.S.usuarios.filter(u => u.activo && (!area || u.area === area)).map(u => [u.id, u.nombre + ' · ' + u.area])), sel, vacio);
  C.opcEtapas = sel => C.opciones(Object.fromEntries(C.ETAPAS.map(k => [k, C.etapaNom(k)])), sel);
  C.nombresEtiquetas = () => C.col('etiqueta').map(x => x.nombre).sort((a, b) => a.localeCompare(b));

  /* ---------- rutas ---------- */
  C.ir = (vista, id) => { location.hash = '#/' + vista + (id ? '/' + id : ''); };
  C.ruta = () => { const p = location.hash.replace(/^#\/?/, '').split('/'); return { vista: p[0] || 'bandeja', id: p[1] || null }; };
  C.render = () => {
    const { vista, id } = C.ruta(); C.vista = vista; C.id = id;
    document.querySelectorAll('.lateral a.item').forEach(a => a.classList.toggle('activo', a.dataset.v === vista || (vista === 'contacto' && a.dataset.v === 'contactos')));
    const cont = document.querySelector('#contenido'); if (!cont) return;
    const fn = C.vistas[vista] || C.vistas.bandeja;
    try { fn(id); } catch (e) { console.error(e); cont.innerHTML = `<div class="panel vacio">${C.icon('alerta')}<h3>Something went wrong showing this screen</h3><p>${C.e(e.message)}</p></div>`; }
    document.querySelector('.app').classList.remove('menu-abierto');
  };
  window.addEventListener('hashchange', () => { C.render(); window.scrollTo(0, 0); });

  /* ---------- armazón ---------- */
  const MENU = [
    ['Work', [['bandeja', 'My inbox', 'bandeja'], ['contactos', 'Contacts', 'contactos'], ['oportunidades', 'Opportunities', 'pipeline'], ['calendario', 'Calendar', 'calendario'],
      ['conversaciones', 'Conversations', 'chat'], ['tareas', 'Tasks', 'tareas']]],
    ['Marketing', [['automatizaciones', 'Automations', 'rayo'], ['resenas', 'Reviews', 'estrella'], ['importar', 'Import list', 'subir']]],
    ['Analytics', [['reportes', 'Reports', 'reportes'], ['inversion', 'Ad spend', 'dinero', 'admin']]],
    ['System', [['ajustes', 'Settings', 'ajustes', 'coord']]]
  ];
  C.pintarLateral = () => {
    const nav = document.querySelector('.lateral nav'); if (!nav) return;
    const yo = C.yo().id, hoyFin = new Date(); hoyFin.setHours(23, 59, 59);
    const misTareas = C.col('tarea').filter(t => t.estado !== 'hecha' && t.responsable === yo && t.vence && new Date(t.vence) <= hoyFin).length;
    const nuevos = C.S.leads.filter(l => l.etapa === 'nuevo' && l.estado === 'abierta').length;
    const cnt = { bandeja: misTareas ? [misTareas, 'alerta'] : null, oportunidades: nuevos ? [nuevos] : null };
    nav.innerHTML = MENU.map(([g, items]) => {
      const vis = items.filter(it => !it[3] || (it[3] === 'admin' ? C.esAdmin() : C.esCoord()));
      if (!vis.length) return '';
      return `<div class="grupo">${g}</div>` + vis.map(([v, t, ic]) => `<a class="item" href="#/${v}" data-v="${v}">${C.icon(ic)}<span>${t}</span>${cnt[v] ? `<span class="num ${cnt[v][1] || ''}">${cnt[v][0]}</span>` : ''}</a>`).join('');
    }).join('');
    const notif = C.col('notificacion').filter(n => n.usuario === yo && !n.leida).length;
    const p = document.querySelector('#btn-notif .punto'); if (p) p.classList.toggle('oculto', !notif);
    document.querySelectorAll('.lateral a.item').forEach(a => a.classList.toggle('activo', a.dataset.v === C.vista || (C.vista === 'contacto' && a.dataset.v === 'contactos')));
  };
  function armazon() {
    const yo = C.yo();
    document.querySelector('#raiz').innerHTML = `<div class="app">
      <aside class="lateral"><div class="marca"><img class="marca-logo" src="img/logo_ev_blanco.png" alt="Elevatus Construction"><span class="marca-crm">CRM</span></div><nav></nav><button class="idioma" type="button" onclick="EVlang()">Español</button>
        <div class="yo"><div class="avatar">${C.iniciales(yo.nombre)}</div><div><div class="nom">${C.e(yo.nombre)}</div><div class="car">${C.e(C.ROLES[yo.rol])} · ${C.e(yo.area)}</div></div>
        <button id="btn-salir" title="Log out">${C.icon('salir')}</button></div></aside>
      <div class="velo"></div>
      <div class="principal">
        ${api.demo ? '<div class="demo-aviso">Demo mode: sample data, nothing is saved.</div>' : ''}
        <header class="superior">
          <button class="icono-btn menu" id="btn-menu" aria-label="Menu">${C.icon('menu')}</button>
          <div class="buscador">${C.icon('buscar')}<input id="buscar" placeholder="Search customer by name, phone or email" autocomplete="off"><div class="resultados oculto"></div></div>
          <div class="derecha">
            <button class="icono-btn" id="btn-notif" aria-label="Notifications">${C.icon('campana')}<span class="punto oculto"></span></button>
            <button class="btn primario btn-nuevo" id="btn-nuevo">${C.icon('mas', 16)}<span>New</span></button>
          </div>
        </header>
        <main class="contenido" id="contenido"></main>
      </div></div>`;
    document.querySelector('#btn-menu').onclick = () => document.querySelector('.app').classList.toggle('menu-abierto');
    document.querySelector('.velo').onclick = () => document.querySelector('.app').classList.remove('menu-abierto');
    document.querySelector('#btn-salir').onclick = async () => { if (await C.confirmar('Log out', 'Do you want to log out?', 'Log out')) C.salirSesion(); };
    document.querySelector('#btn-nuevo').onclick = e => C.menuFlot(e.currentTarget, [
      { texto: 'Contact and opportunity', icono: 'usuario', accion: () => C.nuevoContacto() },
      { texto: 'Task', icono: 'tareas', accion: () => C.formTarea() },
      { texto: 'Appointment', icono: 'calendario', accion: () => C.formCita() },
      { texto: 'Note on a customer', icono: 'nota', accion: () => C.elegirCliente('Note on a customer', id => { C.ir('contacto', id); }) }
    ]);
    document.querySelector('#btn-notif').onclick = e => panelNotif(e.currentTarget);
    buscador();
    C.pintarLateral();
  }
  function buscador() {
    const inp = document.querySelector('#buscar'), res = inp.nextElementSibling; let sel = 0, lista = [];
    const pintar = () => {
      const q = inp.value.trim().toLowerCase(); if (q.length < 2) { res.classList.add('oculto'); return; }
      const qd = q.replace(/\D/g, '');
      lista = C.S.leads.filter(l => (l.nombre || '').toLowerCase().includes(q) || (l.correo || '').toLowerCase().includes(q) || (qd.length >= 3 && String(l.telefono || '').replace(/\D/g, '').includes(qd))).slice(0, 8);
      res.innerHTML = lista.length ? lista.map((l, i) => `<a href="#/contacto/${l.id}" class="${i === sel ? 'sel' : ''}"><div class="avatar">${C.iniciales(l.nombre)}</div><div style="flex:1;min-width:0"><div class="neg">${C.e(l.nombre)}</div><div class="peq mute">${C.e(l.telefono)} · ${C.e(l.ciudad || '')}</div></div>${C.chipEtapa(l.etapa)}</a>`).join('')
        : `<div class="vacio" style="padding:18px">No results for "${C.e(inp.value)}"</div>`;
      res.classList.remove('oculto');
    };
    inp.oninput = () => { sel = 0; pintar(); };
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, lista.length - 1); pintar(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); pintar(); e.preventDefault(); }
      if (e.key === 'Enter' && lista[sel]) { C.ir('contacto', lista[sel].id); inp.value = ''; res.classList.add('oculto'); }
      if (e.key === 'Escape') { inp.value = ''; res.classList.add('oculto'); }
    };
    res.onclick = () => { inp.value = ''; res.classList.add('oculto'); };
    document.addEventListener('click', e => { if (!e.target.closest('.buscador')) res.classList.add('oculto'); });
    document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); } });
  }
  function panelNotif(ancla) {
    document.querySelectorAll('.menu-flot').forEach(x => x.remove());
    const yo = C.yo().id; const ns = C.col('notificacion').filter(n => n.usuario === yo).sort((a, b) => b.creado.localeCompare(a.creado)).slice(0, 15);
    const m = document.createElement('div'); m.className = 'menu-flot notif';
    m.innerHTML = `<div style="padding:8px 10px;display:flex;justify-content:space-between;align-items:center"><h3>Notifications</h3></div>` +
      (ns.length ? ns.map(n => `<div class="n ${n.leida ? '' : 'nueva'}" data-id="${n.id}" data-lead="${n.lead || ''}"><div>${C.e(n.texto)}</div><div class="peq mute">${C.e(n.lead && C.lead(n.lead) ? C.lead(n.lead).nombre + ' · ' : '')}${C.fRel(n.creado)}</div></div>`).join('')
        : '<div class="vacio" style="padding:22px">No notifications</div>');
    document.body.appendChild(m);
    const r = ancla.getBoundingClientRect(); m.style.top = (r.bottom + scrollY + 6) + 'px'; m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
    m.onclick = async e => { const n = e.target.closest('.n'); if (!n) return; m.remove(); if (n.dataset.lead) C.ir('contacto', n.dataset.lead); await api.reg(n.dataset.id, 'notificacion', null, { leida: true }); await C.cargar(); C.pintarLateral(); };
    setTimeout(() => document.addEventListener('click', function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', f); } }), 0);
  }

  /* ---------- formularios compartidos ---------- */
  C.elegirCliente = (titulo, alElegir) => {
    C.dialogo(titulo, `<div class="campo"><label>Customer</label><input id="ec-q" placeholder="Type a name or phone"></div><div id="ec-res"></div>`, {
      ok: false, cancelar: 'Close', alMontar: d => {
        const q = d.querySelector('#ec-q'), r = d.querySelector('#ec-res');
        q.oninput = () => {
          const t = q.value.trim().toLowerCase(); const td = t.replace(/\D/g, '');
          const l = t.length < 2 ? [] : C.S.leads.filter(x => (x.nombre || '').toLowerCase().includes(t) || (td.length > 2 && String(x.telefono).replace(/\D/g, '').includes(td))).slice(0, 8);
          r.innerHTML = l.map(x => `<div class="item-lista" style="cursor:pointer" data-id="${x.id}"><div class="avatar">${C.iniciales(x.nombre)}</div><div><div class="t">${C.e(x.nombre)}</div><div class="s">${C.e(x.telefono)} · ${C.e(C.etapaNom(x.etapa))}</div></div></div>`).join('');
        };
        r.onclick = e => { const it = e.target.closest('[data-id]'); if (it) { d.cerrar(); alElegir(it.dataset.id); } };
      }
    });
  };

  C.nuevoContacto = () => {
    const yo = C.yo();
    C.dialogo('New contact and opportunity', `
      <div class="fila"><div class="campo"><label>Full name or company *</label><input name="nombre" required></div>
      <div class="campo"><label>Mobile phone *</label><input name="telefono" required inputmode="tel" placeholder="(502) 555-0123"></div></div>
      <div class="fila"><div class="campo"><label>Email</label><input name="correo" type="email"></div><div class="campo"><label>City or county</label><input name="ciudad"></div></div>
      <div class="fila"><div class="campo"><label>Service needed</label><select name="solucion">${C.opciones(['Roof replacement', 'Storm damage / insurance claim', 'Roof repair', 'Siding', 'Gutters', 'Commercial roofing'], '', 'Select')}</select></div>
      <div class="campo"><label>Source</label><select name="fuente">${C.opciones(['Incoming call', 'Direct WhatsApp', 'Instagram', 'Referral', 'Fair or event', 'Office visit', 'Google', 'Corporate partner'], 'Referral')}</select></div></div>
      <div class="fila"><div class="campo"><label>Stage</label><select name="etapa">${C.opcEtapas('nuevo')}</select></div>
      <div class="campo"><label>Estimated value (USD)</label><input name="valor" inputmode="numeric" placeholder="0"></div></div>
      <div class="fila"><div class="campo"><label>Team</label><select name="area">${C.opciones(C.AREAS, yo.area === 'Management' ? 'Sales' : yo.area)}</select></div>
      <div class="campo"><label>Owner</label><select name="responsable">${C.opcUsuarios(yo.id)}</select></div></div>
      <div class="campo"><label>First note</label><textarea name="nota" placeholder="What the customer needs, how they found us, what was discussed"></textarea></div>`, {
      ok: 'Create contact', alGuardar: async d => {
        const t = C.tel10(d.telefono); if (t.length < 10) { C.avisar('The phone must have 10 digits', true); return false; }
        const dup = C.S.leads.find(l => C.tel10(l.telefono) === t);
        if (dup && !(await C.confirmar('Possible duplicate', `Already exists <b>${C.e(dup.nombre)}</b> with that phone. Create anyway?`, 'Create anyway'))) { C.ir('contacto', dup.id); return; }
        const id = SPE.uid(); const { nota, ...campos } = d; campos.telefono = '+1' + t; campos.valor = String(d.valor || '').replace(/\D/g, '');
        campos.probabilidad = C.etapaProb(d.etapa);
        await api.lead(id, campos); if (nota && nota.trim()) await api.reg(null, 'nota', id, { texto: nota.trim() });
        await C.notificar(campos.responsable, id, C.yo().nombre + ' assigned you a new customer');
        await C.cargar(); C.pintarLateral(); C.ir('contacto', id); C.avisar('Contact created');
      }
    });
  };

  C.editarOportunidad = id => {
    const l = C.lead(id);
    C.dialogo('Edit opportunity', `
      <div class="fila"><div class="campo"><label>Stage</label><select name="etapa">${C.opcEtapas(l.etapa)}</select></div>
      <div class="campo"><label>Status</label><select name="estado">${C.opciones(C.ESTADOS, l.estado)}</select></div></div>
      <div class="fila"><div class="campo"><label>Estimated job value (USD)</label><input name="valor" inputmode="numeric" value="${l.valor ? Math.round(l.valor) : ''}"></div>
      <div class="campo"><label>Close probability (%)</label><input name="probabilidad" type="number" min="0" max="100" value="${l.probabilidad != null ? l.probabilidad : C.etapaProb(l.etapa)}"></div></div>
      <div class="fila"><div class="campo"><label>Expected close date</label><input name="cierre" type="date" value="${l.cierre || ''}"></div>
      <div class="campo"><label>Temperature</label><select name="temperatura">${C.opciones(C.TEMP, l.temperatura, 'Not set')}</select></div></div>
      <div class="campo" id="eo-motivo"><label>Loss reason</label><select name="motivo">${C.opciones(C.col('motivo').map(m => m.nombre), l.motivo, 'Select')}</select></div>`, {
      alMontar: d => { const s = d.querySelector('[name=estado]'), m = d.querySelector('#eo-motivo'); const f = () => m.classList.toggle('oculto', !['perdida', 'abandonada'].includes(s.value)); s.onchange = f; f(); },
      alGuardar: async d => {
        if (['perdida', 'abandonada'].includes(d.estado) && !d.motivo) { C.avisar('A loss reason is required', true); return false; }
        if (d.estado === 'abierta' || d.estado === 'ganada') d.motivo = '';
        d.valor = String(d.valor || '').replace(/\D/g, '');
        if (d.etapa === 'cerrado' && d.estado === 'abierta') d.estado = 'ganada';
        await C.guardarLead(id, d, 'Opportunity updated');
      }
    });
  };

  C.moverEtapa = async (id, etapa) => {
    const l = C.lead(id); if (!l || l.etapa === etapa) return;
    const campos = { etapa, probabilidad: Math.max(Number(l.probabilidad) || 0, C.etapaProb(etapa)) };
    if (etapa === 'cerrado') {
      if (!(await C.confirmar('Job won', `Do you confirm that <b>${C.e(l.nombre)}</b> signed the job? It will be marked as won.`, 'Yes, close as won'))) return C.render();
      campos.estado = 'ganada'; campos.probabilidad = 100;
      const res = C.deLead('resena', id); if (!res.length) await api.reg(null, 'resena', id, { estado: 'pendiente' });
    }
    if (l.estado !== 'abierta' && etapa !== 'cerrado') campos.estado = 'abierta';
    await C.guardarLead(id, campos, 'Moved to ' + C.etapaNom(etapa));
  };

  C.marcarPerdida = id => {
    C.dialogo('Mark as lost', `<div class="campo"><label>Reason *</label><select name="motivo" required>${C.opciones(C.col('motivo').map(m => m.nombre), '', 'Select')}</select></div>
      <div class="campo"><label>Status</label><select name="estado">${C.opciones({ perdida: 'Lost', abandonada: 'Abandoned (never replies)' }, 'perdida')}</select></div>
      <div class="campo"><label>Comment</label><textarea name="nota" placeholder="What happened"></textarea></div>`, {
      ok: 'Mark lost', peligro: true, alGuardar: async d => {
        if (d.nota && d.nota.trim()) await api.reg(null, 'nota', id, { texto: 'Lost: ' + d.nota.trim() });
        await C.guardarLead(id, { estado: d.estado, motivo: d.motivo }, 'Opportunity marked as lost');
      }
    });
  };

  C.traspasar = id => {
    const l = C.lead(id);
    C.dialogo('Hand off to another team', `<p class="mute" style="margin-top:0">The customer goes to the receiving person's inbox and the hand-off is logged in the history.</p>
      <div class="fila"><div class="campo"><label>Receiving team *</label><select name="area" id="tr-area">${C.opciones(C.AREAS, l.area === 'Sales' ? 'Estimating' : 'Sales')}</select></div>
      <div class="campo"><label>Person *</label><select name="responsable" id="tr-resp" required></select></div></div>
      <div class="campo"><label>What is handed off *</label><textarea name="nota" required placeholder="Customer status, what's missing, agreements, documents sent"></textarea></div>
      <div class="campo"><label>Move to stage</label><select name="etapa">${C.opcEtapas(l.etapa)}</select></div>`, {
      ok: 'Hand off customer', alMontar: d => {
        const a = d.querySelector('#tr-area'), r = d.querySelector('#tr-resp');
        const f = () => { r.innerHTML = C.opcUsuarios('', 'Select', a.value); }; a.onchange = f; f();
      },
      alGuardar: async d => {
        await api.reg(null, 'evento', id, { tipo: 'traspaso', area_de: l.area, area_a: d.area, resp_de: l.responsable, resp_a: d.responsable, texto: d.nota });
        await C.notificar(d.responsable, id, C.yo().nombre + ' handed you this customer: ' + d.nota.slice(0, 80));
        await C.guardarLead(id, { area: d.area, responsable: d.responsable, etapa: d.etapa }, 'Customer handed to ' + C.nomUsuario(d.responsable));
      }
    });
  };

  C.formTarea = (lead, t) => {
    t = t || {}; const yo = C.yo();
    const vence = t.vence || (() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.toISOString(); })();
    C.dialogo(t.id ? 'Edit task' : 'New task', `
      ${lead ? `<p class="mute" style="margin-top:0">Customer: <b>${C.e(C.lead(lead).nombre)}</b></p>` : `<div class="campo"><label>Customer *</label><select name="lead" required>${C.opciones(Object.fromEntries(C.S.leads.filter(l => l.estado === 'abierta').map(l => [l.id, l.nombre + ' · ' + l.telefono])), '', 'Select')}</select></div>`}
      <div class="campo"><label>Title *</label><input name="titulo" required value="${C.e(t.titulo || '')}" placeholder="e.g. Send estimate with gutters"></div>
      <div class="fila"><div class="campo"><label>Type</label><select name="tipo">${C.opciones(C.TAREA_TIPOS, t.tipo || 'llamar')}</select></div>
      <div class="campo"><label>Priority</label><select name="prioridad">${C.opciones({ alta: 'High', media: 'Medium', baja: 'Low' }, t.prioridad || 'media')}</select></div></div>
      <div class="fila"><div class="campo"><label>Due *</label><input name="vence" type="datetime-local" required value="${C.localInput(vence)}"></div>
      <div class="campo"><label>Owner</label><select name="responsable">${C.opcUsuarios(t.responsable || (lead && C.lead(lead).responsable) || yo.id, null)}</select></div></div>
      <div class="campo"><label>Details</label><textarea name="detalle">${C.e(t.detalle || '')}</textarea></div>`, {
      ok: t.id ? 'Save' : 'Create task', izq: t.id ? `<button type="button" class="btn peligro" id="t-borrar">${C.icon('borrar', 16)}Delete</button>` : '',
      alMontar: d => { const b = d.querySelector('#t-borrar'); if (b) b.onclick = async () => { if (await C.confirmar('Delete task', 'Delete this task?', 'Delete', true)) { d.cerrar(); C.borrarReg(t.id, 'Task deleted'); } }; },
      alGuardar: async d => {
        const lid = lead || d.lead; const datos = { titulo: d.titulo, tipo: d.tipo, prioridad: d.prioridad, vence: C.deInput(d.vence), responsable: d.responsable, detalle: d.detalle, estado: t.estado || 'pendiente' };
        if (!t.id) await C.notificar(d.responsable, lid, C.yo().nombre + ' assigned you a task: ' + d.titulo);
        await C.guardarReg(t.id, 'tarea', lid, datos, t.id ? 'Task updated' : 'Task created');
      }
    });
  };
  C.completarTarea = async t => {
    const hecha = t.estado !== 'hecha';
    await api.reg(t.id, 'tarea', t.lead, { estado: hecha ? 'hecha' : 'pendiente', hecha_en: hecha ? new Date().toISOString() : null, hecha_por: C.yo().id });
    await C.cargar(); C.pintarLateral(); C.render(); C.avisar(hecha ? 'Task done' : 'Task reopened');
  };

  C.formCita = (lead, fecha, c) => {
    c = c || {}; const f = c.fecha || fecha || (() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d.toISOString(); })();
    const l = lead && C.lead(lead);
    C.dialogo(c.id ? 'Edit appointment' : 'Schedule appointment', `
      ${lead ? `<p class="mute" style="margin-top:0">Customer: <b>${C.e(l.nombre)}</b></p>` : `<div class="campo"><label>Customer *</label><select name="lead" required>${C.opciones(Object.fromEntries(C.S.leads.filter(x => x.estado === 'abierta').map(x => [x.id, x.nombre + ' · ' + x.telefono])), '', 'Select')}</select></div>`}
      <div class="fila"><div class="campo"><label>Type</label><select name="tipo">${C.opciones(C.CITA_TIPOS, c.tipo || 'visita')}</select></div>
      <div class="campo"><label>Status</label><select name="estado">${C.opciones(C.CITA_ESTADOS, c.estado || 'programada')}</select></div></div>
      <div class="fila"><div class="campo"><label>Date and time *</label><input name="fecha" type="datetime-local" required value="${C.localInput(f)}"></div>
      <div class="campo"><label>Duration</label><select name="duracion">${C.opciones({ 30: '30 min', 60: '1 hour', 90: '1 h 30', 120: '2 hours', 240: 'Half day' }, c.duracion || 60)}</select></div></div>
      <div class="campo"><label>Address</label><input name="direccion" value="${C.e(c.direccion || (l && l.ciudad) || '')}"></div>
      <div class="campo"><label>Assigned to</label><select name="responsable">${C.opcUsuarios(c.responsable || (l && l.responsable) || C.yo().id, null)}</select></div>
      <div class="campo"><label>Note</label><textarea name="nota">${C.e(c.nota || '')}</textarea></div>`, {
      ok: c.id ? 'Save' : 'Schedule', izq: c.id ? `<button type="button" class="btn peligro" id="c-borrar">${C.icon('borrar', 16)}Delete</button>` : '',
      alMontar: d => { const b = d.querySelector('#c-borrar'); if (b) b.onclick = async () => { if (await C.confirmar('Delete appointment', 'Delete this appointment?', 'Delete', true)) { d.cerrar(); C.borrarReg(c.id, 'Appointment deleted'); } }; },
      alGuardar: async d => {
        const lid = lead || d.lead; const datos = { tipo: d.tipo, estado: d.estado, fecha: C.deInput(d.fecha), duracion: Number(d.duracion), direccion: d.direccion, responsable: d.responsable, nota: d.nota };
        if (c.estado && c.estado !== d.estado) await C.evento(lid, { tipo: 'cita', texto: 'Appointment ' + C.CITA_TIPOS[d.tipo].toLowerCase() + ': ' + C.CITA_ESTADOS[d.estado].toLowerCase() });
        if (!c.id) await C.notificar(d.responsable, lid, 'New appointment assigned: ' + C.fFechaHora(datos.fecha));
        await api.reg(c.id, 'cita', lid, datos);
        const ld = C.lead(lid);
        if (!c.id && ld && ['nuevo', 'contactado'].includes(ld.etapa)) await api.lead(lid, { etapa: d.tipo === 'visita' ? 'visita' : 'cita', probabilidad: Math.max(Number(ld.probabilidad) || 0, C.etapaProb(d.tipo === 'visita' ? 'visita' : 'cita')) });
        await C.cargar(); C.pintarLateral(); C.render(); C.avisar(c.id ? 'Appointment updated' : 'Inspection scheduled');
      }
    });
  };

  C.formLlamada = lead => {
    C.dialogo('Log call', `<div class="campo"><label>Result</label><select name="resultado">${C.opciones(['Answered', 'No answer', 'Wrong number', 'Call back', 'Booked appointment'], 'Answered')}</select></div>
      <div class="campo"><label>What was discussed</label><textarea name="texto" required></textarea></div>`, {
      ok: 'Log', alGuardar: async d => {
        await api.reg(null, 'evento', lead, { tipo: 'llamada', resultado: d.resultado, texto: d.texto });
        const l = C.lead(lead); if (l.etapa === 'nuevo' && d.resultado !== 'No answer' && d.resultado !== 'Wrong number') await api.lead(lead, { etapa: 'contactado' });
        await C.cargar(); C.render(); C.avisar('Call logged');
      }
    });
  };
  C.formArchivo = lead => {
    C.dialogo('Attach estimate or file', `<div class="campo"><label>Name *</label><input name="nombre" required placeholder="Roof replacement estimate"></div>
      <div class="campo"><label>Link *</label><input name="url" required placeholder="https://drive.google.com/..."><span class="ayuda">Paste the Drive, OneDrive or other link.</span></div>
      <div class="campo"><label>Estimate amount (USD)</label><input name="valor" inputmode="numeric"></div>`, {
      ok: 'Attach', alGuardar: async d => {
        if (!/^https?:\/\//.test(d.url)) { C.avisar('The link must start with https://', true); return false; }
        const v = String(d.valor || '').replace(/\D/g, '');
        await api.reg(null, 'evento', lead, { tipo: 'archivo', texto: d.nombre, url: d.url, valor: v || null });
        if (v) await api.lead(lead, { valor: v });
        await C.cargar(); C.render(); C.avisar('File attached');
      }
    });
  };

  /* ---------- sesión ---------- */
  C.salirSesion = async () => { await api.salir(); location.hash = ''; pantallaIngreso(); };
  function pantallaIngreso(msg) {
    document.querySelector('#raiz').innerHTML = `<div class="ingreso">
      <div class="ingreso-marca"><img class="logo" src="img/logo_ev_blanco.png" alt="Elevatus Construction">
        <div><h2>Sales and project management</h2><p>Customers, opportunities, inspections and team follow-up in one place.</p></div>
        <div class="peq" style="color:#6f8396">Elevatus Construction</div></div>
      <div class="ingreso-form"><form id="f-ingreso">
        <h1>Sign in</h1><p class="sub">Use your username and personal PIN.</p>
        <div class="campo"><label>User</label><input name="usuario" autocomplete="username" autocapitalize="none" required></div>
        <div class="campo"><label>PIN</label><input name="pin" type="password" inputmode="numeric" autocomplete="current-password" required></div>
        <p id="ing-msg" class="peq" style="color:var(--bad);min-height:18px;margin:0 0 8px">${C.e(msg || '')}</p>
        <button class="btn primario" style="width:100%;justify-content:center;height:42px">Sign in</button>
        <p class="ingreso-pie">Forgot your PIN? Ask management to reset it.</p>
      </form></div></div>`;
    document.querySelector('#f-ingreso').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target); const b = e.target.querySelector('button'); b.disabled = true;
      try { const r = await api.ingresar(f.get('usuario'), f.get('pin')); if (r.cambiar_pin) pantallaPin(); else await entrar(); }
      catch (er) { document.querySelector('#ing-msg').textContent = traducirError(er); b.disabled = false; }
    };
  }
  function pantallaPin() {
    document.querySelector('#raiz').innerHTML = `<div class="ingreso"><div class="ingreso-marca"><img class="logo" src="img/logo_ev_blanco.png" alt="Elevatus Construction"><div><h2>Create your personal PIN</h2><p>For security, the starting PIN is changed on first sign-in. No one else should know it.</p></div><div></div></div>
      <div class="ingreso-form"><form id="f-pin"><h1>New PIN</h1><p class="sub">4 to 8 digits.</p>
      <div class="campo"><label>New PIN</label><input name="a" type="password" inputmode="numeric" autocomplete="new-password" required></div>
      <div class="campo"><label>Repeat PIN</label><input name="b" type="password" inputmode="numeric" autocomplete="new-password" required></div>
      <p id="pin-msg" class="peq" style="color:var(--bad);min-height:18px;margin:0 0 8px"></p>
      <button class="btn primario" style="width:100%;justify-content:center;height:42px">Save and sign in</button></form></div></div>`;
    document.querySelector('#f-pin').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target); const m = document.querySelector('#pin-msg');
      if (f.get('a') !== f.get('b')) { m.textContent = 'The PINs don\'t match.'; return; }
      if (!/^\d{4,8}$/.test(f.get('a')) || f.get('a') === '2026') { m.textContent = 'Use 4 to 8 digits, other than 2026.'; return; }
      try { await api.cambiarPin(f.get('a')); await entrar(); } catch (er) { m.textContent = traducirError(er); }
    };
  }
  async function entrar() {
    document.querySelector('#raiz').innerHTML = `<div style="padding:40px"><div class="esq" style="width:40%"></div><div class="esq"></div><div class="esq" style="width:70%"></div></div>`;
    try { await C.cargar(); }
    catch (e) {
      const m = String(e.message);
      if (m.includes('cambiar_pin')) return pantallaPin();
      localStorage.removeItem('ev_crm_token'); return pantallaIngreso(m.includes('sesion') ? 'Your session ended. Sign in again.' : traducirError(e));
    }
    armazon(); C.render();
    clearInterval(C._t); C._t = setInterval(async () => {
      if (document.hidden || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      try { await C.cargar(); C.pintarLateral(); if (['bandeja', 'oportunidades', 'conversaciones', 'contacto', 'tareas'].includes(C.vista)) C.render(); } catch (e) {}
    }, 60000);
  }
  C.iniciar = () => { if (api.demo || api.token()) entrar(); else pantallaIngreso(); };
})();
