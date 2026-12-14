/* CRM Elevatus · vistas: calendario, conversaciones, tareas, automatizaciones, reseñas, importar, reportes, inversión, ajustes */
(function () {
  const C = window.CRM, e = C.e, I = C.icon;
  const $ = s => document.querySelector(s);
  const cont = () => $('#contenido');
  const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  /* ================= CALENDARIO ================= */
  const FC = { mes: null, resp: '', vista: 'mes' };
  C.vistas.calendario = () => {
    if (!FC.mes) { const d = new Date(); FC.mes = new Date(d.getFullYear(), d.getMonth(), 1); }
    if (matchMedia('(max-width:640px)').matches && !FC.elegido) FC.vista = 'agenda';
    let citas = C.col('cita').filter(c => c.fecha);
    if (FC.resp === '_yo') citas = citas.filter(c => c.responsable === C.yo().id); else if (FC.resp) citas = citas.filter(c => c.responsable === FC.resp);
    const m = FC.mes, ini = new Date(m); ini.setDate(1 - ((m.getDay() + 6) % 7));
    const hoy = new Date().toDateString();
    const porDia = {}; citas.forEach(c => { const k = new Date(c.fecha).toDateString(); (porDia[k] = porDia[k] || []).push(c); });
    Object.values(porDia).forEach(a => a.sort((x, y) => x.fecha.localeCompare(y.fecha)));
    let cuerpo = '';
    if (FC.vista === 'mes') {
      let celdas = ''; for (let i = 0; i < 42; i++) {
        const d = new Date(ini); d.setDate(ini.getDate() + i); const k = d.toDateString(); const cs = porDia[k] || [];
        celdas += `<div class="dia ${d.getMonth() !== m.getMonth() ? 'fuera' : ''} ${k === hoy ? 'hoy' : ''}" data-dia="${d.toISOString()}"><div class="num">${d.getDate()}</div>
          ${cs.slice(0, 3).map(c => { const l = C.lead(c.lead); return `<div class="ev ${c.estado} ${c.tipo === 'llamada' ? 'llamada' : ''}" data-cita="${c.id}" title="${e((l ? l.nombre : '') + ' · ' + C.fHora(c.fecha))}">${C.fHora(c.fecha).replace(' ', '').replace('. m.', '')} ${e(l ? l.nombre : 'Appointment')}</div>`; }).join('')}
          ${cs.length > 3 ? `<div class="peq mute">+${cs.length - 3} more</div>` : ''}</div>`;
      }
      cuerpo = `<div class="panel" style="overflow:hidden"><div class="cal">${DIAS.map(d => `<div class="dn">${d}</div>`).join('')}${celdas}</div></div>`;
    } else {
      const desde = new Date(new Date().toDateString()); const lista = citas.filter(c => new Date(c.fecha) >= desde).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 60);
      let ult = ''; cuerpo = `<div class="panel">${lista.length ? lista.map(c => { const k = new Date(c.fecha).toDateString(); const l = C.lead(c.lead); const cab = k !== ult ? `<div class="agenda-dia">${C.fFecha(c.fecha)}${k === hoy ? ' · Today' : ''}</div>` : ''; ult = k;
        return cab + `<div class="item-lista" style="padding:12px 16px;cursor:pointer" data-cita="${c.id}"><div class="lt-ico cita">${I(c.tipo === 'llamada' ? 'telefono' : 'calendario')}</div><div style="flex:1;min-width:0"><div class="t">${C.fHora(c.fecha)} · ${e(l ? l.nombre : 'Customer')}</div><div class="s">${e(C.CITA_TIPOS[c.tipo] || '')} · ${e(c.direccion || '')} · ${e(C.nomUsuario(c.responsable))}</div></div>${C.chipCita(c.estado)}</div>`; }).join('')
        : `<div class="vacio">${I('calendario')}<h3>No upcoming appointments</h3></div>`}</div>`;
    }
    const prox = citas.filter(c => new Date(c.fecha) >= new Date(hoy) && ['programada', 'confirmada'].includes(c.estado)).length;
    cont().innerHTML = `<div class="cabecera"><div><h1>Calendar</h1><p class="sub">${prox} upcoming appointments</p></div>
      <div class="acciones"><div class="listas" style="margin:0"><button data-cv="mes" class="${FC.vista === 'mes' ? 'activo' : ''}">Month</button><button data-cv="agenda" class="${FC.vista === 'agenda' ? 'activo' : ''}">Agenda</button></div>
      <select class="control" id="c-resp" style="width:auto"><option value="">Whole team</option><option value="_yo"${FC.resp === '_yo' ? ' selected' : ''}>My appointments</option>${C.S.usuarios.map(u => `<option value="${u.id}"${FC.resp === u.id ? ' selected' : ''}>${e(u.nombre)}</option>`).join('')}</select>
      <button class="btn primario" id="c-nueva">${I('mas', 16)}Schedule appointment</button></div></div>
      ${FC.vista === 'mes' ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><button class="btn chico" id="c-ant">${I('izq', 14)}</button><h2 style="min-width:170px;text-align:center">${C.MESES[m.getMonth()]} ${m.getFullYear()}</h2><button class="btn chico" id="c-sig">${I('der', 14)}</button><button class="btn chico plano" id="c-hoy">Today</button></div>` : ''}
      ${cuerpo}`;
    cont().querySelectorAll('[data-cv]').forEach(b => b.onclick = () => { FC.vista = b.dataset.cv; FC.elegido = true; C.render(); });
    $('#c-resp').onchange = ev => { FC.resp = ev.target.value; C.render(); };
    $('#c-nueva').onclick = () => C.formCita();
    if ($('#c-ant')) { $('#c-ant').onclick = () => { FC.mes = new Date(m.getFullYear(), m.getMonth() - 1, 1); C.render(); }; $('#c-sig').onclick = () => { FC.mes = new Date(m.getFullYear(), m.getMonth() + 1, 1); C.render(); }; $('#c-hoy').onclick = () => { FC.mes = null; C.render(); }; }
    cont().querySelectorAll('[data-cita]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const c = C.col('cita').find(y => y.id === x.dataset.cita); verCita(c); });
    cont().querySelectorAll('[data-dia]').forEach(x => x.onclick = () => { const d = new Date(x.dataset.dia); d.setHours(10, 0, 0, 0); C.formCita(null, d.toISOString()); });
  };
  function verCita(c) {
    const l = C.lead(c.lead);
    C.dialogo((C.CITA_TIPOS[c.tipo] || 'Appointment') + ' · ' + (l ? l.nombre : ''), `<dl class="dl"><dt>Date</dt><dd>${C.fFechaHora(c.fecha)}</dd><dt>Duration</dt><dd>${c.duracion || 60} min</dd><dt>Address</dt><dd>${e(c.direccion || '—')}</dd>
      <dt>Assigned to</dt><dd>${e(C.nomUsuario(c.responsable))}</dd><dt>Status</dt><dd>${C.chipCita(c.estado)}</dd><dt>Phone</dt><dd>${e(l ? l.telefono : '')}</dd></dl>${c.nota ? `<p class="lt-texto caja" style="margin-top:14px">${e(c.nota)}</p>` : ''}
      <div class="acciones" style="margin-top:16px">${Object.entries({ confirmada: 'Confirmed', asistio: 'Showed up', no_asistio: 'No-show', cancelada: 'Cancel' }).map(([k, t]) => `<button type="button" class="btn chico" data-est="${k}">${t}</button>`).join('')}</div>`, {
      ok: 'Open customer', cancelar: 'Close', izq: `<button type="button" class="btn" id="vc-edit">${I('editar', 16)}Edit</button>`,
      alMontar: d => {
        d.querySelector('#vc-edit').onclick = () => { d.cerrar(); C.formCita(c.lead, null, c); };
        d.querySelectorAll('[data-est]').forEach(b => b.onclick = async () => {
          d.cerrar(); await SPE.api.reg(c.id, 'cita', c.lead, { estado: b.dataset.est });
          await C.evento(c.lead, { tipo: 'cita', texto: (C.CITA_TIPOS[c.tipo] || 'Appointment') + ': ' + C.CITA_ESTADOS[b.dataset.est].toLowerCase() });
          if (b.dataset.est === 'asistio' && c.tipo === 'visita' && l && C.ETAPAS.indexOf(l.etapa) < 3) await SPE.api.lead(c.lead, { etapa: 'visita' });
          await C.recargar(); C.avisar('Appointment updated');
        });
      },
      alGuardar: () => { C.ir('contacto', c.lead); }
    });
  }

  /* ================= CONVERSACIONES ================= */
  let convSel = null, convQ = '', convCanal = '';
  C.vistas.conversaciones = id => {
    const msjs = C.col('mensaje');
    const porLead = {}; msjs.forEach(m => { (porLead[m.lead] = porLead[m.lead] || []).push(m); });
    C.S.leads.filter(l => l.notas_viejas && !porLead[l.id]).forEach(l => porLead[l.id] = []);
    let hilos = Object.keys(porLead).map(k => { const l = C.lead(k); if (!l) return null; const ms = porLead[k].sort((a, b) => (a.fecha || a.creado).localeCompare(b.fecha || b.creado)); const u = ms[ms.length - 1]; return { l, ms, u, f: u ? (u.fecha || u.creado) : l.creado }; }).filter(Boolean);
    if (convCanal) hilos = hilos.filter(h => h.ms.some(m => m.canal === convCanal));
    if (convQ) { const q = convQ.toLowerCase(); hilos = hilos.filter(h => h.l.nombre.toLowerCase().includes(q) || String(h.l.telefono).includes(q)); }
    hilos.sort((a, b) => b.f.localeCompare(a.f));
    convSel = id || convSel; const h = hilos.find(x => x.l.id === convSel);
    const conector = C.ajuste();
    cont().innerHTML = `<div class="cabecera"><div><h1>Conversations</h1><p class="sub">WhatsApp and SMS · Instagram ${conector.manychat_estado === 'conectado' ? '' : '(not connected yet)'} · Email ${conector.correo_estado === 'conectado' ? '' : '(not connected yet)'}</p></div></div>
      <div class="panel conv ${id ? 'con-hilo' : ''}">
        <div class="lista"><div class="filtros"><input id="cv-q" placeholder="Search" value="${e(convQ)}" style="flex:1;max-width:none"><select id="cv-canal">${C.opciones({ whatsapp: 'WhatsApp', instagram: 'Instagram', correo: 'Email' }, convCanal, 'All')}</select></div>
          ${hilos.length ? hilos.map(x => `<a href="#/conversaciones/${x.l.id}" class="${x.l.id === convSel ? 'activo' : ''}"><div class="avatar">${C.iniciales(x.l.nombre)}</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:6px"><b class="peq" style="font-size:13px">${e(x.l.nombre)}</b><span class="peq mute">${C.fRel(x.f)}</span></div>
            <div class="ult">${x.u ? (x.u.direccion === 'entrante' ? '' : 'You: ') + e(x.u.texto) : 'Form summary'}</div></div></a>`).join('')
          : `<div class="vacio">${I('chat')}<h3>No conversations</h3><p>Messages the team sends from the CRM will show up here.</p></div>`}</div>
        <div class="hilo">${h ? `<div class="ph" style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line)">
            <div style="display:flex;gap:10px;align-items:center"><a href="#/conversaciones" class="icono-btn" style="display:${matchMedia('(max-width:980px)').matches ? 'grid' : 'none'}">${I('izq')}</a><div class="avatar">${C.iniciales(h.l.nombre)}</div><div><b>${e(h.l.nombre)}</b><div class="peq mute">${e(h.l.telefono)} · ${e(C.etapaNom(h.l.etapa))}</div></div></div>
            <a class="btn chico" href="#/contacto/${h.l.id}">View record</a></div>
          <div class="msjs" id="msjs">${h.l.notas_viejas ? `<div class="burbuja" style="align-self:center;background:#fffaf0;border-color:#f2e0b8;max-width:90%"><b>Form summary</b><br>${e(h.l.notas_viejas)}</div>` : ''}
            ${h.ms.map(m => `<div class="burbuja ${m.direccion === 'entrante' ? '' : 'saliente'}">${e(m.texto)}<div class="meta">${m.autor_tipo === 'bot' ? 'Assistant' : m.autor_tipo === 'cliente' ? e(h.l.nombre.split(' ')[0]) : e(C.nomUsuario(m.autor))} · ${e(m.canal === 'instagram' ? 'Instagram' : m.canal === 'correo' ? 'Email' : 'WhatsApp')} · ${C.fFechaHora(m.fecha || m.creado)}</div></div>`).join('')}</div>
          <div class="escribir"><textarea id="cv-txt" placeholder="Write the message. WhatsApp opens to send it and it is logged here."></textarea><button class="btn primario" id="cv-env">${I('chat', 16)}Send</button></div>`
          : `<div class="vacio" style="margin:auto">${I('chat')}<h3>Choose a conversation</h3></div>`}</div></div>`;
    const m = $('#msjs'); if (m) m.scrollTop = m.scrollHeight;
    let tq; $('#cv-q').oninput = ev => { clearTimeout(tq); tq = setTimeout(() => { convQ = ev.target.value; C.render(); const i = $('#cv-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    $('#cv-canal').onchange = ev => { convCanal = ev.target.value; C.render(); };
    if ($('#cv-env')) $('#cv-env').onclick = async () => {
      const t = $('#cv-txt').value.trim(); if (!t) return;
      const w = C.wa(h.l.telefono, t); if (w) window.open(w, '_blank', 'noopener');
      await SPE.api.reg(null, 'mensaje', h.l.id, { canal: 'whatsapp', direccion: 'saliente', autor_tipo: 'asesor', texto: t, fecha: new Date().toISOString() });
      if (h.l.etapa === 'nuevo') await SPE.api.lead(h.l.id, { etapa: 'contactado' });
      await C.recargar();
    };
  };

  /* ================= TAREAS ================= */
  const FT = { resp: '_yo', estado: 'pendiente', tipo: '', cuando: '' };
  C.vistas.tareas = () => {
    let t = C.col('tarea');
    if (FT.resp === '_yo') t = t.filter(x => x.responsable === C.yo().id); else if (FT.resp) t = t.filter(x => x.responsable === FT.resp);
    if (FT.estado) t = t.filter(x => (x.estado || 'pendiente') === FT.estado); if (FT.tipo) t = t.filter(x => x.tipo === FT.tipo);
    if (FT.cuando) t = t.filter(x => C.estadoVence(x) === FT.cuando);
    t.sort((a, b) => (a.vence || '9').localeCompare(b.vence || '9'));
    const grupos = { vencida: 'Overdue', hoy: 'Today', proxima: 'Upcoming', '': 'Done' };
    cont().innerHTML = `<div class="cabecera"><div><h1>Tasks</h1><p class="sub">${t.length} tasks</p></div><div class="acciones"><button class="btn primario" id="t-nueva">${I('mas', 16)}New task</button></div></div>
      <div class="panel"><div class="filtros"><select data-ft="resp"><option value="_yo"${FT.resp === '_yo' ? ' selected' : ''}>My tasks</option><option value=""${!FT.resp ? ' selected' : ''}>Whole team</option>${C.S.usuarios.map(u => `<option value="${u.id}"${FT.resp === u.id ? ' selected' : ''}>${e(u.nombre)}</option>`).join('')}</select>
        <select data-ft="estado">${C.opciones({ pendiente: 'Pending', hecha: 'Done' }, FT.estado, 'All')}</select><select data-ft="tipo">${C.opciones(C.TAREA_TIPOS, FT.tipo, 'All types')}</select>
        <select data-ft="cuando">${C.opciones({ vencida: 'Overdue', hoy: 'Today', proxima: 'Upcoming' }, FT.cuando, 'Any date')}</select></div>
        ${t.length ? Object.entries(grupos).map(([k, n]) => { const g = t.filter(x => C.estadoVence(x) === k); return g.length ? `<div class="seccion"><h3>${n}<span class="chip">${g.length}</span></h3>${g.map(x => C.htmlTarea(x, true)).join('')}</div>` : ''; }).join('')
        : `<div class="vacio">${I('tareas')}<h3>No tasks match these filters</h3></div>`}</div>`;
    cont().querySelectorAll('[data-ft]').forEach(s => s.onchange = () => { FT[s.dataset.ft] = s.value; C.render(); });
    $('#t-nueva').onclick = () => C.formTarea();
    C.enlazarTareas(cont());
  };

  /* ================= AUTOMATIZACIONES ================= */
  C.vistas.automatizaciones = () => {
    const reglas = C.col('automatizacion'); const log = C.col('evento').filter(x => x.tipo === 'auto').sort((a, b) => b.creado.localeCompare(a.creado)).slice(0, 25);
    const tiempo = m => { m = Number(m); if (!m) return 'Immediate'; const a = Math.abs(m); const t = a >= 1440 ? Math.round(a / 1440) + ' d' : a >= 60 ? Math.round(a / 60) + ' h' : a + ' min'; return m < 0 ? t + ' antes' : 'After ' + t; };
    const icCanal = { whatsapp: 'chat', correo: 'correo', instagram: 'instagram', interno: 'campana' };
    cont().innerHTML = `<div class="cabecera"><div><h1>Automations</h1><p class="sub">CRM rules. WhatsApp or SMS rules are ready for when an automatic channel is connected; until then the team sends messages with one click.</p></div></div>
      <div class="rejilla" style="grid-template-columns:1.6fr 1fr;align-items:start" id="au-rej">
        <div class="panel"><div class="ph"><h2>Rules</h2><span class="peq mute">${reglas.filter(r => r.activa).length} active of ${reglas.length}</span></div>
          ${reglas.map(r => `<div class="regla"><div class="ico">${I(icCanal[r.canal] || 'rayo')}</div><div style="flex:1;min-width:0"><div class="neg">${e(r.nombre)}</div>
            <div class="peq mute">When: ${e(r.disparador)} · ${tiempo(r.minutos)}</div>
            ${r.conectada ? '' : `<span class="chip warn" style="margin-top:4px">${r.canal === 'correo' || r.canal === 'instagram' ? 'Not connected yet' : 'Not connected yet'}</span>`}</div>
            ${C.esCoord() ? `<button class="btn chico plano" data-ed="${r.id}">${I('editar', 14)}</button><label class="interruptor" title="Turn on or off"><input type="checkbox" data-act="${r.id}" ${r.activa ? 'checked' : ''}><span></span></label>` : `<span class="chip ${r.activa ? 'ok' : ''}">${r.activa ? 'Active' : 'Inactive'}</span>`}</div>`).join('')}</div>
        <div class="panel"><div class="ph"><h2>Recent runs</h2></div><div class="pb" style="padding-top:4px">
          ${log.length ? log.map(x => { const l = C.lead(x.lead); return `<div class="item-lista"><div class="lt-ico">${I('rayo')}</div><div><div class="t">${e(x.texto)}</div><div class="s">${l ? `<a href="#/contacto/${l.id}">${e(l.nombre)}</a> · ` : ''}${C.fRel(x.creado)}</div></div></div>`; }).join('')
          : '<p class="mute peq">When an automation runs it will be logged here.</p>'}</div></div></div>`;
    if (matchMedia('(max-width:980px)').matches) $('#au-rej').style.gridTemplateColumns = '1fr';
    cont().querySelectorAll('[data-act]').forEach(c => c.onchange = () => C.guardarReg(c.dataset.act, 'automatizacion', null, { activa: c.checked }, c.checked ? 'Rule on' : 'Rule off'));
    cont().querySelectorAll('[data-ed]').forEach(b => b.onclick = () => {
      const r = reglas.find(x => x.id === b.dataset.ed);
      C.dialogo(r.nombre, `<div class="campo"><label>Time (minutes)</label><input name="minutos" type="number" value="${e(r.minutos)}"><span class="ayuda">Negative = before the appointment. 60 = 1 hour, 1440 = 1 day.</span></div>
        <div class="campo"><label>Message</label><textarea name="texto" style="min-height:120px">${e(r.texto)}</textarea><span class="ayuda">Variables: {nombre} (name), {hora} (time), {fecha} (date), {enlace} (link)</span></div>`, {
        alGuardar: d => C.guardarReg(r.id, 'automatizacion', null, { minutos: Number(d.minutos), texto: d.texto }, 'Rule saved')
      });
    });
  };

  /* ================= RESEÑAS ================= */
  C.vistas.resenas = () => {
    const ganadas = C.S.leads.filter(l => l.estado === 'ganada' || l.etapa === 'cerrado');
    const est = l => { const r = C.deLead('resena', l.id)[0]; return r ? r.estado : 'pendiente'; };
    const n = k => ganadas.filter(l => est(l) === k).length; const enlace = C.ajuste().enlace_resenas;
    cont().innerHTML = `<div class="cabecera"><div><h1>Google reviews</h1><p class="sub">Review request for every won job to strengthen the Google Business profile.</p></div>
      <div class="acciones">${C.esCoord() ? `<button class="btn" id="r-enl">${I('enlace', 16)}${enlace ? 'Change link' : 'Set up link'}</button>` : ''}</div></div>
      ${!enlace ? `<div class="panel pb" style="margin-bottom:16px;background:var(--warn-soft);border-color:#f0dca8">${I('alerta', 16)} The Google Business Profile review link is missing. Set it up to send requests.</div>` : ''}
      <div class="rejilla g3" style="margin-bottom:16px">${C.kpi('Not requested yet', n('pendiente'))}${C.kpi('Requests sent', n('enviada'))}${C.kpi('Reviews received', n('recibida'), ganadas.length ? Math.round(n('recibida') / ganadas.length * 100) + '% of jobs' : '')}</div>
      <div class="panel tabla-env"><table class="tabla"><thead><tr><th>Customer</th><th class="col-opc">Job</th><th class="col-opc">Closed</th><th>Status</th><th></th></tr></thead><tbody>
        ${ganadas.map(l => { const s = est(l); return `<tr><td><a class="nom" href="#/contacto/${l.id}">${e(l.nombre)}</a><div class="peq mute">${e(l.telefono)}</div></td><td class="col-opc">${e(C.solCorta(l.solucion))}</td><td class="col-opc">${C.fFecha(l.etapa_desde)}</td>
          <td><span class="chip ${s === 'recibida' ? 'ok' : s === 'enviada' ? 'e-nuevo' : 'warn'}">${{ pendiente: 'Pending', enviada: 'Sent', recibida: 'Received' }[s]}</span></td>
          <td class="der"><span class="acciones" style="justify-content:flex-end">${s !== 'recibida' ? `<button class="btn chico" data-sol="${l.id}">${s === 'enviada' ? 'Resend' : 'Request'}</button><button class="btn chico plano" data-rec="${l.id}">Mark received</button>` : ''}</span></td></tr>`; }).join('')}</tbody></table>
        ${!ganadas.length ? `<div class="vacio">${I('estrella')}<h3>No won jobs yet</h3></div>` : ''}</div>`;
    cont().querySelectorAll('[data-sol]').forEach(b => b.onclick = () => C.solicitarResena(b.dataset.sol));
    cont().querySelectorAll('[data-rec]').forEach(b => b.onclick = async () => { const r = C.deLead('resena', b.dataset.rec)[0]; await SPE.api.reg(r ? r.id : null, 'resena', b.dataset.rec, { estado: 'recibida' }); await C.evento(b.dataset.rec, { tipo: 'resena', texto: 'marked the Google review as received' }); C.recargar(); });
    if ($('#r-enl')) $('#r-enl').onclick = editarEnlace;
  };
  function editarEnlace() {
    const a = C.ajuste();
    C.dialogo('Review link', `<div class="campo"><label>Google Business Profile link</label><input name="enlace" value="${e(a.enlace_resenas || '')}" placeholder="https://g.page/r/.../review"><span class="ayuda">In Google Business: Ask for reviews, copy link.</span></div>`, {
      alGuardar: d => C.guardarReg(a.id, 'ajuste', null, { enlace_resenas: d.enlace.trim() }, 'Link saved')
    });
  }

  /* ================= IMPORTAR (reactivación) ================= */
  let imp = null;
  C.vistas.importar = () => {
    if (!C.esCoord()) { cont().innerHTML = `<div class="panel vacio">${I('candado')}<h3>Only team leads and admins can import</h3></div>`; return; }
    imp = imp || { paso: 1 };
    const campos = { nombre: 'Name', telefono: 'Phone', correo: 'Email', ciudad: 'City', solucion: 'Service or interest', factura: 'Insurance', notas: 'Notes' };
    let html = '';
    if (imp.paso === 1) html = `<div class="panel pb"><label class="zona-archivo" for="imp-f">${I('subir', 34)}<h3 style="margin:10px 0 4px">Upload the Excel or CSV customer list</h3><p style="margin:0">Files .xlsx, .xls or .csv. The first row must have the column titles.</p></label>
        <input type="file" id="imp-f" accept=".xlsx,.xls,.csv" class="oculto"><p class="peq mute" style="margin-top:14px">Phones are normalized to +1, invalid ones are dropped and existing customers are not duplicated (they only get the batch tag).</p></div>`;
    if (imp.paso === 2) {
      const tels = imp.filas.map(f => C.tel10(f[imp.mapa.telefono]));
      const exist = new Set(C.S.leads.map(l => C.tel10(l.telefono))); const vistos = new Set();
      let val = 0, dup = 0, inv = 0, rep = 0; tels.forEach(t => { if (t.length < 10) inv++; else if (exist.has(t)) dup++; else if (vistos.has(t)) rep++; else { val++; vistos.add(t); } });
      imp.resumen = { val, dup, inv, rep };
      html = `<div class="panel"><div class="ph"><h2>Match the columns</h2><span class="peq mute">${e(imp.archivo)} · ${imp.filas.length} filas</span></div><div class="pb">
        <div class="rejilla g3" style="gap:0 14px">${Object.entries(campos).map(([k, t]) => `<div class="campo"><label>${t}${k === 'telefono' ? ' *' : ''}</label><select data-map="${k}">${C.opciones(imp.cols, imp.mapa[k], 'Don\'t import')}</select></div>`).join('')}</div>
        <div class="fila"><div class="campo"><label>Batch tag *</label><input id="imp-et" value="${e(imp.etiqueta)}"></div><div class="campo"><label>Assign to</label><select id="imp-resp">${C.opcUsuarios(imp.resp || '', 'Unassigned (the team lead assigns it)')}</select></div></div>
        <div class="rejilla g4" style="margin:6px 0 16px">${C.kpi('New customers', val)}${C.kpi('Already exist (get tagged)', dup)}${C.kpi('Repeated in the file', rep)}${C.kpi('Invalid phone', inv)}</div>
        <h3 style="margin-bottom:8px">Preview</h3><div class="tabla-env"><table class="tabla"><thead><tr>${Object.keys(campos).filter(k => imp.mapa[k]).map(k => `<th>${campos[k]}</th>`).join('')}<th>Result</th></tr></thead><tbody>
          ${imp.filas.slice(0, 8).map((f, i) => `<tr>${Object.keys(campos).filter(k => imp.mapa[k]).map(k => `<td>${e(f[imp.mapa[k]])}</td>`).join('')}<td>${tels[i].length < 10 ? '<span class="chip bad">Invalid</span>' : exist.has(tels[i]) ? '<span class="chip warn">Already exists</span>' : '<span class="chip ok">New</span>'}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="df" style="display:flex;justify-content:space-between;padding:14px 16px;border-top:1px solid var(--line)"><button class="btn" id="imp-atras">Choose another file</button><button class="btn primario" id="imp-ok">Import ${val + dup} registros</button></div></div>`;
    }
    if (imp.paso === 3) html = `<div class="panel vacio">${I('ok')}<h3>Import finished</h3><p>${imp.res.importados} new customers · ${imp.res.duplicados} already existed and were tagged · ${imp.res.invalidos} dropped.</p>
      <div class="acciones" style="justify-content:center;margin-top:14px"><button class="btn" id="imp-otra">Import another file</button><button class="btn primario" id="imp-ver">See batch in contacts</button></div></div>`;
    cont().innerHTML = `<div class="cabecera"><div><h1>Import customer list</h1><p class="sub">Reactivation campaign: import, clean-up and tagging.</p></div></div>
      <div class="importar-paso"><span class="ok"></span><span class="${imp.paso >= 2 ? 'ok' : ''}"></span><span class="${imp.paso >= 3 ? 'ok' : ''}"></span></div>${html}`;
    if (imp.paso === 1) $('#imp-f').onchange = async ev => {
      const f = ev.target.files[0]; if (!f) return;
      try {
        await cargarXLSX(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const filas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
        if (!filas.length) return C.avisar('The file has no rows', true);
        const cols = Object.keys(filas[0]); const g = (re) => cols.find(c => re.test(c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''))) || '';
        imp = { paso: 2, archivo: f.name, filas, cols, etiqueta: 'Reactivation ' + C.MESES[new Date().getMonth()].toLowerCase() + ' ' + new Date().getFullYear(),
          mapa: { nombre: g(/nombre|cliente|razon/), telefono: g(/cel|tel|whats|movil|numero/), correo: g(/correo|mail/), ciudad: g(/ciudad|municip/), solucion: g(/solucion|interes|producto|servicio/), factura: g(/factura|consumo|pago/), notas: g(/nota|observ|coment/) } };
        C.render();
      } catch (er) { console.error(er); C.avisar('Could not read the file', true); }
    };
    if (imp.paso === 2) {
      cont().querySelectorAll('[data-map]').forEach(s => s.onchange = () => { imp.mapa[s.dataset.map] = s.value; C.render(); });
      $('#imp-et').onchange = ev => imp.etiqueta = ev.target.value; $('#imp-resp').onchange = ev => imp.resp = ev.target.value;
      $('#imp-atras').onclick = () => { imp = null; C.render(); };
      $('#imp-ok').onclick = async ev => {
        if (!imp.mapa.telefono) return C.avisar('Choose the phone column', true);
        const et = ($('#imp-et').value || '').trim(); if (!et) return C.avisar('Type the batch tag', true);
        ev.target.disabled = true; ev.target.textContent = 'Importing...';
        const filas = imp.filas.map(f => Object.fromEntries(Object.entries(imp.mapa).filter(([, v]) => v).map(([k, v]) => [k, String(f[v] || '').trim()])));
        const tot = { importados: 0, duplicados: 0, invalidos: 0 };
        try {
          if (!C.nombresEtiquetas().includes(et)) await SPE.api.reg(null, 'etiqueta', null, { nombre: et });
          for (let i = 0; i < filas.length; i += 200) { const r = await SPE.api.importar(filas.slice(i, i + 200), et); Object.keys(tot).forEach(k => tot[k] += r[k]); ev.target.textContent = 'Importing ' + Math.min(filas.length, i + 200) + ' of ' + filas.length; }
          await C.cargar();
          const resp = $('#imp-resp').value; if (resp) for (const l of C.S.leads.filter(x => x.etiquetas.includes(et) && !x.responsable)) await SPE.api.lead(l.id, { responsable: resp });
          await C.cargar(); C.pintarLateral();
          imp = { paso: 3, res: tot, etiqueta: et }; C.render();
        } catch (er) { C.avisar('Import error: ' + er.message, true); ev.target.disabled = false; }
      };
    }
    if (imp.paso === 3) { $('#imp-otra').onclick = () => { imp = null; C.render(); }; $('#imp-ver').onclick = () => { const et = imp.etiqueta; imp = null; Object.assign(C.filtrosContactos, { q: '', etapa: '', estado: '', area: '', resp: '', sol: '', temp: '', canal: '', desde: '', hasta: '', lista: '', pag: 0, etiqueta: et }); C.ir('contactos'); }; }
  };
  function cargarXLSX() {
    if (window.XLSX) return Promise.resolve();
    return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  }

  /* ================= REPORTES ================= */
  const FR = { periodo: '30', resp: '', area: '' };
  function rango(p) {
    const fin = new Date(); let ini;
    if (p === 'mes') ini = new Date(fin.getFullYear(), fin.getMonth(), 1);
    else if (p === 'todo') ini = new Date(2020, 0, 1);
    else { ini = new Date(); ini.setDate(ini.getDate() - Number(p)); ini.setHours(0, 0, 0, 0); }
    const dur = fin - ini; return { ini, fin, pIni: new Date(ini - dur), pFin: ini };
  }
  function inversionEn(ini, fin) {
    return C.col('inversion').reduce((s, x) => {
      const a = new Date(x.desde + 'T00:00:00'), b = new Date(x.hasta + 'T23:59:59'); const dias = Math.max(1, (b - a) / 864e5);
      const sol = Math.max(0, (Math.min(b, fin) - Math.max(a, ini)) / 864e5); return s + (Number(x.valor) || 0) * Math.min(1, sol / dias);
    }, 0);
  }
  function metricas(ini, fin) {
    let leads = C.S.leads.filter(l => new Date(l.creado) >= ini && new Date(l.creado) <= fin);
    if (FR.resp) leads = leads.filter(l => l.responsable === FR.resp); if (FR.area) leads = leads.filter(l => l.area === FR.area);
    const ids = new Set(leads.map(l => l.id));
    const citas = C.col('cita').filter(c => new Date(c.fecha) >= ini && new Date(c.fecha) <= fin && (!FR.resp || c.responsable === FR.resp));
    const agendados = leads.filter(l => C.ETAPAS.indexOf(l.etapa) >= 2 || C.deLead('cita', l.id).length).length;
    const cerradas = citas.filter(c => ['asistio', 'no_asistio'].includes(c.estado)); const asis = cerradas.filter(c => c.estado === 'asistio').length;
    const inv = inversionEn(ini, fin);
    const ganadasPer = C.S.leads.filter(l => l.estado === 'ganada' && new Date(l.etapa_desde) >= ini && new Date(l.etapa_desde) <= fin && (!FR.resp || l.responsable === FR.resp) && (!FR.area || l.area === FR.area));
    const real = ganadasPer.reduce((s, l) => s + (Number(l.valor) || 0), 0);
    const resp = leads.filter(l => l.primera_respuesta).map(l => (new Date(l.primera_respuesta) - new Date(l.creado)) / 6e4).filter(x => x >= 0);
    return { leads, ids, n: leads.length, agendados, pAg: leads.length ? agendados / leads.length * 100 : 0, citas: citas.length, asis, pAsis: cerradas.length ? asis / cerradas.length * 100 : 0,
      inv, cpl: leads.length ? inv / leads.length : 0, real, ganadas: ganadasPer.length, tResp: resp.length ? resp.reduce((a, b) => a + b, 0) / resp.length : null };
  }
  C.vistas.reportes = () => {
    const r = rango(FR.periodo), M = metricas(r.ini, r.fin), P = metricas(r.pIni, r.pFin);
    const abiertas = C.S.leads.filter(l => l.estado === 'abierta' && (!FR.resp || l.responsable === FR.resp) && (!FR.area || l.area === FR.area));
    const proyectada = abiertas.reduce((s, l) => s + (Number(l.valor) || 0) * ((l.probabilidad != null ? l.probabilidad : C.etapaProb(l.etapa)) / 100), 0);
    const invTotal = inversionEn(new Date(2020, 0, 1), new Date()); const realTotal = C.S.leads.filter(l => l.estado === 'ganada').reduce((s, l) => s + (Number(l.valor) || 0), 0);
    const roi = invTotal ? (realTotal - invTotal) / invTotal * 100 : null; const admin = C.esAdmin();
    const delta = (a, b, inv) => { if (!b) return ''; const d = (a - b) / b * 100; if (!isFinite(d) || Math.abs(d) < .5) return '<span class="mute">Same as previous period</span>'; const bueno = inv ? d < 0 : d > 0; return `<span class="d ${bueno ? 'sube' : 'baja'}">${d > 0 ? '+' : ''}${Math.round(d)}% vs. previous period</span>`; };
    const embudo = C.ETAPAS.map(k => [k, M.leads.filter(l => C.ETAPAS.indexOf(l.etapa) >= C.ETAPAS.indexOf(k)).length]);
    const agrupar = fn => { const g = {}; M.leads.forEach(l => { const k = fn(l) || 'No data'; (g[k] = g[k] || []).push(l); }); return Object.entries(g).sort((a, b) => b[1].length - a[1].length); };
    const porFuente = agrupar(l => C.fuente(l)), porResp = agrupar(l => C.nomUsuario(l.responsable)), porSol = agrupar(l => C.solCorta(l.solucion));
    const motivos = {}; C.S.leads.filter(l => l.motivo && ['perdida', 'abandonada'].includes(l.estado) && M.ids.has(l.id)).forEach(l => motivos[l.motivo] = (motivos[l.motivo] || 0) + 1);
    const maxF = Math.max(1, ...porFuente.map(x => x[1].length)), maxR = Math.max(1, ...porResp.map(x => x[1].length)), maxM = Math.max(1, ...Object.values(motivos));
    const tabla = (filas, max) => `<div class="barras">${filas.slice(0, 8).map(([k, ls]) => { const ag = ls.filter(l => C.ETAPAS.indexOf(l.etapa) >= 2).length, g = ls.filter(l => l.estado === 'ganada').length;
      return `<div class="b"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${e(k)}">${e(k)}</span><div class="pista"><i style="width:${ls.length / max * 100}%"></i></div><span class="der peq"><b>${ls.length}</b> · ${ag} booked · ${g} won</span></div>`; }).join('') || '<p class="mute peq">No data for this period</p>'}</div>`;
    const nomP = { 7: 'Last 7 days', 30: 'Last 30 days', 90: 'Last 90 days', mes: 'This month', todo: 'Full history' };
    cont().innerHTML = `<div class="cabecera"><div><h1>Reports</h1><p class="sub">${nomP[FR.periodo]} · ${C.fFecha(r.ini.toISOString())} a ${C.fFecha(r.fin.toISOString())}</p></div>
      <div class="acciones no-imprimir"><select class="control" id="r-per" style="width:auto">${C.opciones(nomP, FR.periodo)}</select>
        <select class="control" id="r-resp" style="width:auto"><option value="">Whole team</option>${C.S.usuarios.map(u => `<option value="${u.id}"${FR.resp === u.id ? ' selected' : ''}>${e(u.nombre)}</option>`).join('')}</select>
        <select class="control" id="r-area" style="width:auto">${C.opciones(C.AREAS, FR.area, 'All teams')}</select>
        <button class="btn" id="r-csv">${I('bajar', 16)}CSV</button><button class="btn" id="r-imp">${I('imprimir', 16)}Weekly report</button></div></div>
      <div class="rejilla g4" style="margin-bottom:16px">
        <div class="panel kpi"><div class="et">Leads received</div><div class="v">${M.n}</div><div class="d">${delta(M.n, P.n)}</div></div>
        ${admin ? `<div class="panel kpi"><div class="et">Cost per lead</div><div class="v">${M.inv ? C.dinero(M.cpl) : '—'}</div><div class="d">${M.inv ? delta(M.cpl, P.cpl, true) : '<span class="mute">Log ad spend</span>'}</div></div>` : ''}
        <div class="panel kpi"><div class="et">Booking rate</div><div class="v">${Math.round(M.pAg)}%</div><div class="d">${M.agendados} with appointment${P.pAg ? ' · ' + delta(M.pAg, P.pAg) : ''}</div></div>
        <div class="panel kpi"><div class="et">Show rate</div><div class="v">${M.citas ? Math.round(M.pAsis) + '%' : '—'}</div><div class="d mute">${M.asis} showed up of ${M.citas} appointments</div></div>
        <div class="panel kpi"><div class="et">Projected revenue</div><div class="v">${C.dineroCorto(proyectada)}</div><div class="d mute">${abiertas.length} open opportunities, weighted</div></div>
        <div class="panel kpi"><div class="et">Closed sales</div><div class="v">${C.dineroCorto(M.real)}</div><div class="d">${M.ganadas} jobs${P.real ? ' · ' + delta(M.real, P.real) : ''}</div></div>
        ${admin ? `<div class="panel kpi"><div class="et">Cumulative ROI</div><div class="v">${roi == null ? '—' : Math.round(roi) + '%'}</div><div class="d mute">${C.dineroCorto(realTotal)} sold on ${C.dineroCorto(invTotal)} spent</div></div>` : ''}
        <div class="panel kpi"><div class="et">First response</div><div class="v">${M.tResp == null ? '—' : M.tResp < 60 ? Math.round(M.tResp) + ' min' : (M.tResp / 60).toFixed(1) + ' h'}</div><div class="d mute">Average from when the lead comes in</div></div>
      </div>
      <div class="rejilla g2" style="margin-bottom:16px">
        <div class="panel"><div class="ph"><h2>Funnel for the period</h2></div><div class="pb embudo">${embudo.map(([k, n], i) => `<div class="paso"><span class="neg">${e(C.etapaNom(k))}</span><div><div class="bar" style="width:${M.n ? Math.max(8, n / M.n * 100) : 8}%;background:var(--e-${k})">${n}</div></div><span class="peq mute der">${i && embudo[i - 1][1] ? Math.round(n / embudo[i - 1][1] * 100) + '% of previous' : M.n ? '100%' : ''}</span></div>`).join('')}</div></div>
        <div class="panel"><div class="ph"><h2>By campaign or source</h2></div><div class="pb">${tabla(porFuente, maxF)}</div></div>
        <div class="panel"><div class="ph"><h2>By owner</h2></div><div class="pb">${tabla(porResp, maxR)}</div></div>
        <div class="panel"><div class="ph"><h2>By service</h2></div><div class="pb">${tabla(porSol, Math.max(1, ...porSol.map(x => x[1].length)))}</div></div>
        <div class="panel"><div class="ph"><h2>Loss reasons</h2></div><div class="pb"><div class="barras">${Object.entries(motivos).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="b"><span>${e(k)}</span><div class="pista"><i style="width:${n / maxM * 100}%;background:var(--bad)"></i></div><span class="der"><b>${n}</b></span></div>`).join('') || '<p class="mute peq">No losses in this period</p>'}</div></div></div>
        <div class="panel"><div class="ph"><h2>By team (open today)</h2></div><div class="pb"><div class="barras">${C.AREAS.map(a => { const ls = abiertas.filter(l => l.area === a); return `<div class="b"><span>${a}</span><div class="pista"><i style="width:${abiertas.length ? ls.length / abiertas.length * 100 : 0}%;background:var(--navy3)"></i></div><span class="der peq"><b>${ls.length}</b> · ${C.dineroCorto(ls.reduce((s, l) => s + (Number(l.valor) || 0), 0))}</span></div>`; }).join('')}</div></div></div>
      </div>`;
    $('#r-per').onchange = ev => { FR.periodo = ev.target.value; C.render(); }; $('#r-resp').onchange = ev => { FR.resp = ev.target.value; C.render(); }; $('#r-area').onchange = ev => { FR.area = ev.target.value; C.render(); };
    $('#r-imp').onclick = () => { if (FR.periodo !== '7') { FR.periodo = '7'; C.render(); } setTimeout(() => window.print(), 200); };
    $('#r-csv').onclick = () => C.csv('reporte-star-peak-' + C.hoyISO() + '.csv', [['Metric', 'Current period', 'Previous period'], ['Leads', M.n, P.n], ...(admin ? [['Ad spend', Math.round(M.inv), Math.round(P.inv)], ['Cost per lead', Math.round(M.cpl), Math.round(P.cpl)]] : []),
      ['% booked', Math.round(M.pAg), Math.round(P.pAg)], ['Show rate', Math.round(M.pAsis), Math.round(P.pAsis)], ['Closed sales', M.real, P.real], ['Jobs won', M.ganadas, P.ganadas], ['Projected revenue', Math.round(proyectada), ''], ...(admin ? [['Cumulative ROI %', roi == null ? '' : Math.round(roi), '']] : []),
      [], ['Source', 'Leads', 'Scheduled', 'Won'], ...porFuente.map(([k, ls]) => [k, ls.length, ls.filter(l => C.ETAPAS.indexOf(l.etapa) >= 2).length, ls.filter(l => l.estado === 'ganada').length])]);
  };

  /* ================= INVERSIÓN ================= */
  C.vistas.inversion = () => {
    if (!C.esAdmin()) { cont().innerHTML = `<div class="panel vacio">${I('candado')}<h3>Only management can see ad spend</h3></div>`; return; }
    const inv = C.col('inversion').sort((a, b) => b.desde.localeCompare(a.desde));
    const total = inv.reduce((s, x) => s + (Number(x.valor) || 0), 0);
    cont().innerHTML = `<div class="cabecera"><div><h1>Ad spend</h1><p class="sub">Basis for cost per lead and ROI. Admins only.</p></div><div class="acciones"><button class="btn primario" id="i-nueva">${I('mas', 16)}Log ad spend</button></div></div>
      <div class="rejilla g3" style="margin-bottom:16px">${C.kpi('Ad spend logged', C.dinero(total))}${C.kpi('Records', inv.length)}${C.kpi('Leads with campaign', C.S.leads.filter(l => l.tracking && l.tracking.utm_campaign).length)}</div>
      <div class="panel tabla-env"><table class="tabla"><thead><tr><th>Campaign</th><th>From</th><th>To</th><th class="der">Value</th><th class="col-opc der">Campaign leads</th><th class="col-opc der">CPL</th><th></th></tr></thead><tbody>
        ${inv.map(x => { const n = C.S.leads.filter(l => C.fuente(l) === x.campana && l.creado.slice(0, 10) >= x.desde && l.creado.slice(0, 10) <= x.hasta).length;
          return `<tr><td class="nom">${e(x.campana)}</td><td>${C.fFecha(x.desde)}</td><td>${C.fFecha(x.hasta)}</td><td class="der neg">${C.dinero(x.valor)}</td><td class="col-opc der">${n}</td><td class="col-opc der">${n ? C.dinero(x.valor / n) : '—'}</td>
          <td class="der"><button class="btn chico plano" data-ei="${x.id}">${I('editar', 14)}</button><button class="btn chico plano" data-bi="${x.id}">${I('borrar', 14)}</button></td></tr>`; }).join('')}</tbody></table>
        ${!inv.length ? `<div class="vacio">${I('dinero')}<h3>No ad spend logged</h3><p>Log spend by campaign and period to calculate cost per lead and ROI.</p></div>` : ''}</div>`;
    const form = x => { x = x || {}; const camps = [...new Set(C.S.leads.map(l => l.tracking && l.tracking.utm_campaign).filter(Boolean))];
      C.dialogo(x.id ? 'Edit ad spend' : 'Log ad spend', `<div class="campo"><label>Campaign *</label><input name="campana" list="i-camps" required value="${e(x.campana || '')}"><datalist id="i-camps">${camps.map(c => `<option value="${e(c)}">`).join('')}</datalist></div>
        <div class="fila"><div class="campo"><label>From *</label><input type="date" name="desde" required value="${x.desde || ''}"></div><div class="campo"><label>To *</label><input type="date" name="hasta" required value="${x.hasta || ''}"></div></div>
        <div class="campo"><label>Amount spent (USD) *</label><input name="valor" inputmode="numeric" required value="${x.valor || ''}"></div>`, {
        alGuardar: d => { if (d.hasta < d.desde) { C.avisar('The end date is before the start date', true); return false; } return C.guardarReg(x.id, 'inversion', null, { campana: d.campana, desde: d.desde, hasta: d.hasta, valor: Number(String(d.valor).replace(/\D/g, '')) }, 'Ad spend saved'); }
      }); };
    $('#i-nueva').onclick = () => form();
    cont().querySelectorAll('[data-ei]').forEach(b => b.onclick = () => form(inv.find(x => x.id === b.dataset.ei)));
    cont().querySelectorAll('[data-bi]').forEach(b => b.onclick = async () => { if (await C.confirmar('Delete record', 'Delete this ad spend record?', 'Delete', true)) C.borrarReg(b.dataset.bi, 'Record deleted'); });
  };

  /* ================= AJUSTES ================= */
  let pestAj = 'usuarios';
  C.vistas.ajustes = () => {
    if (!C.esCoord()) { cont().innerHTML = `<div class="panel vacio">${I('candado')}<h3>Team leads and admins only</h3></div>`; return; }
    const admin = C.esAdmin(); const P = [['usuarios', 'Users'], ['etapas', 'Pipeline stages'], ['etiquetas', 'Tags'], ['motivos', 'Loss reasons'], ['campos', 'Job fields'], ['empresa', 'Company and connections']];
    let html = '';
    if (pestAj === 'usuarios') html = `<div class="ph"><h2>Team</h2>${admin ? `<button class="btn primario chico" id="u-nuevo">${I('mas', 14)}New user</button>` : ''}</div>
      <div class="tabla-env"><table class="tabla"><thead><tr><th>Name</th><th>User</th><th class="col-opc">Team</th><th class="col-opc">Role</th><th>Status</th><th></th></tr></thead><tbody>
      ${C.S.usuarios.map(u => `<tr><td><div style="display:flex;gap:10px;align-items:center"><div class="avatar">${C.iniciales(u.nombre)}</div><div><div class="nom">${e(u.nombre)}</div><div class="peq mute">${e(u.cargo || '')}</div></div></div></td><td>${e(u.usuario)}</td>
        <td class="col-opc">${e(u.area)}</td><td class="col-opc">${e(C.ROLES[u.rol])}</td><td>${u.activo ? (u.cambiar_pin ? '<span class="chip warn">Starting PIN</span>' : '<span class="chip ok">Active</span>') : '<span class="chip">Inactive</span>'}</td>
        <td class="der">${admin ? `<button class="btn chico plano" data-eu="${u.id}">${I('editar', 14)}Edit</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="peq mute" style="padding:0 16px 14px">New users sign in with PIN 2026 and the system asks them to change it.</p>`;
    if (pestAj === 'etapas') html = `<div class="ph"><h2>Pipeline stages</h2></div><div class="pb"><p class="mute" style="margin-top:0">The five stages of the sale. You can change the visible name and the default close probability.</p>
      <form id="f-et">${C.ETAPAS.map((k, i) => `<div class="fila" style="align-items:flex-end"><div class="campo" style="flex:0 0 40px"><label>&nbsp;</label><span class="chip e-${k}" style="height:38px;justify-content:center">${i + 1}</span></div><div class="campo"><label>Name</label><input name="n_${k}" value="${e(C.etapaNom(k))}" ${admin ? '' : 'disabled'}></div><div class="campo" style="flex:0 0 140px"><label>Probabilidad %</label><input type="number" min="0" max="100" name="p_${k}" value="${C.etapaProb(k)}" ${admin ? '' : 'disabled'}></div></div>`).join('')}
      ${admin ? '<button class="btn primario">Save stages</button>' : ''}</form></div>`;
    const catalogo = (col, titulo, ayuda) => `<div class="ph"><h2>${titulo}</h2><button class="btn primario chico" id="cat-n">${I('mas', 14)}Add</button></div><div class="pb"><p class="mute" style="margin-top:0">${ayuda}</p>
      ${C.col(col).sort((a, b) => a.nombre.localeCompare(b.nombre)).map(x => `<div class="item-lista"><div style="flex:1" class="t">${e(x.nombre)}${col === 'campo' ? ` <span class="peq mute">· ${e(x.tipo)}</span>` : ''}</div>${col === 'etiqueta' ? `<span class="peq mute">${C.S.leads.filter(l => l.etiquetas.includes(x.nombre)).length} customers</span>` : ''}<button class="btn chico plano" data-bc="${x.id}">${I('borrar', 14)}</button></div>`).join('') || '<p class="mute peq">Empty</p>'}</div>`;
    if (pestAj === 'etiquetas') html = catalogo('etiqueta', 'Tags', 'To segment customers: campaigns, import batches, customer type.');
    if (pestAj === 'motivos') html = catalogo('motivo', 'Loss reasons', 'Required when marking an opportunity as lost. They feed the loss report.');
    if (pestAj === 'campos') html = catalogo('campo', 'Job fields', 'Job details filled in on each customer\'s record (roof type, squares, insurance company).');
    if (pestAj === 'empresa') { const a = C.ajuste(); html = `<div class="ph"><h2>Company and connections</h2></div><div class="pb"><form id="f-emp">
      <div class="fila"><div class="campo"><label>Company name</label><input name="empresa" value="${e(a.empresa || '')}"></div><div class="campo"><label>Google review link</label><input name="enlace_resenas" value="${e(a.enlace_resenas || '')}"></div></div>
      <h3 style="margin:8px 0 12px">Channels</h3>
      ${[['WhatsApp / SMS', 'Sent by the rep from the customer\'s record', 'ok', 'Manual'], ['Instagram (ManyChat)', 'Receives leads from messages and comments', a.manychat_estado === 'conectado' ? 'ok' : 'warn', a.manychat_estado === 'conectado' ? 'Connected' : 'Not connected yet'],
        ['Email', 'Welcome and reminders by email', a.correo_estado === 'conectado' ? 'ok' : 'warn', a.correo_estado === 'conectado' ? 'Connected' : 'Not connected yet']]
        .map(([n, d, cl, t]) => `<div class="item-lista"><div style="flex:1"><div class="t">${n}</div><div class="s">${d}</div></div><span class="chip ${cl}">${t}</span></div>`).join('')}
      <button class="btn primario" style="margin-top:14px">Save</button></form></div>`; }
    cont().innerHTML = `<div class="cabecera"><div><h1>Settings</h1></div></div><div class="panel"><div class="pestanas">${P.map(([k, t]) => `<button data-pa="${k}" class="${pestAj === k ? 'activo' : ''}">${t}</button>`).join('')}</div>${html}</div>`;
    cont().querySelectorAll('[data-pa]').forEach(b => b.onclick = () => { pestAj = b.dataset.pa; C.render(); });
    const formU = u => { u = u || {};
      C.dialogo(u.id ? 'Edit user' : 'New user', `<div class="fila"><div class="campo"><label>Name *</label><input name="nombre" required value="${e(u.nombre || '')}"></div><div class="campo"><label>Username *</label><input name="usuario" required autocapitalize="none" value="${e(u.usuario || '')}"></div></div>
        <div class="fila"><div class="campo"><label>Job title</label><input name="cargo" value="${e(u.cargo || '')}"></div><div class="campo"><label>Team</label><select name="area">${C.opciones(C.AREAS, u.area || 'Sales')}</select></div></div>
        <div class="campo"><label>Role</label><select name="rol">${C.opciones(C.ROLES, u.rol || 'asesor')}</select><span class="ayuda">Admin: everything, including ad spend and users. Team lead: settings, imports and automations. Sales rep: customers, tasks and appointments.</span></div>
        ${u.id ? `<label style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><input type="checkbox" name="activo" ${u.activo ? 'checked' : ''}> Active user</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="resetear_pin"> Reset PIN to 2026</label>` : ''}`, {
        alGuardar: d => { if (u.id) { d.activo = !!d.activo; d.resetear_pin = !!d.resetear_pin; } d.usuario = d.usuario.toLowerCase().trim(); return C.guardarUsuario(u.id, d, u.id ? 'User updated' : 'User created with PIN 2026'); }
      }); };
    if ($('#u-nuevo')) $('#u-nuevo').onclick = () => formU();
    cont().querySelectorAll('[data-eu]').forEach(b => b.onclick = () => formU(C.usuario(b.dataset.eu)));
    if ($('#f-et')) $('#f-et').onsubmit = ev => { ev.preventDefault(); const f = new FormData(ev.target); const etapas = {}; C.ETAPAS.forEach(k => etapas[k] = { nombre: f.get('n_' + k), prob: Number(f.get('p_' + k)) }); C.guardarReg(C.ajuste().id, 'ajuste', null, { etapas }, 'Stages saved'); };
    if ($('#f-emp')) $('#f-emp').onsubmit = ev => { ev.preventDefault(); const f = new FormData(ev.target); C.guardarReg(C.ajuste().id, 'ajuste', null, { empresa: f.get('empresa'), enlace_resenas: f.get('enlace_resenas').trim() }, 'Settings saved'); };
    const colDe = { etiquetas: 'etiqueta', motivos: 'motivo', campos: 'campo' }[pestAj];
    if ($('#cat-n')) $('#cat-n').onclick = () => C.dialogo('Add', `<div class="campo"><label>Name *</label><input name="nombre" required></div>${colDe === 'campo' ? `<div class="campo"><label>Type</label><select name="tipo">${C.opciones({ texto: 'Text', numero: 'Number', fecha: 'Date' }, 'texto')}</select></div>` : ''}`, {
      alGuardar: d => C.guardarReg(null, colDe, null, colDe === 'campo' ? { nombre: d.nombre, tipo: d.tipo, clave: d.nombre.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '').slice(0, 20) } : { nombre: d.nombre.trim() }, 'Added')
    });
    cont().querySelectorAll('[data-bc]').forEach(b => b.onclick = async () => { if (await C.confirmar('Delete', 'Delete this item? Customers that have it are not changed.', 'Delete', true)) C.borrarReg(b.dataset.bc, 'Deleted'); });
  };
})();
