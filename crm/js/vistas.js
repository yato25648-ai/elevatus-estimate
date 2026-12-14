/* CRM Elevatus · vistas: bandeja, contactos, ficha, oportunidades */
(function () {
  const C = window.CRM, e = C.e, I = C.icon;
  const $ = s => document.querySelector(s);
  const cont = () => $('#contenido');

  /* utilidades de tareas */
  C.estadoVence = t => {
    if (t.estado === 'hecha' || !t.vence) return '';
    const v = new Date(t.vence), hoy = new Date(); const fin = new Date(); fin.setHours(23, 59, 59);
    if (v < hoy && v.toDateString() !== hoy.toDateString()) return 'vencida'; if (v <= fin) return 'hoy'; return 'proxima';
  };
  C.htmlTarea = (t, conCliente) => {
    const ev = C.estadoVence(t); const l = C.lead(t.lead);
    return `<div class="item-lista" data-tarea="${t.id}">
      <button class="check ${t.estado === 'hecha' ? 'hecho' : ''}" data-hecha="${t.id}" title="${t.estado === 'hecha' ? 'Reopen' : 'Mark done'}">${t.estado === 'hecha' ? I('ok') : ''}</button>
      <div style="flex:1;min-width:0;cursor:pointer" data-editar-tarea="${t.id}">
        <div class="t" style="${t.estado === 'hecha' ? 'text-decoration:line-through;color:var(--mute)' : ''}">${e(t.titulo)}</div>
        <div class="s">${conCliente && l ? `<a href="#/contacto/${l.id}" onclick="event.stopPropagation()">${e(l.nombre)}</a> · ` : ''}
          <span class="${ev === 'vencida' ? 'vence-mal' : ev === 'hoy' ? 'vence-hoy' : ''}">${ev === 'vencida' ? 'Overdue · ' : ev === 'hoy' ? 'Today · ' : ''}${C.fFechaHora(t.vence)}</span>
          · ${e(C.TAREA_TIPOS[t.tipo] || 'Task')} · ${e(C.nomUsuario(t.responsable))}</div></div>
      ${t.prioridad === 'alta' && t.estado !== 'hecha' ? '<span class="chip bad">High</span>' : ''}</div>`;
  };
  C.enlazarTareas = raiz => {
    raiz.querySelectorAll('[data-hecha]').forEach(b => b.onclick = ev => { ev.stopPropagation(); C.completarTarea(C.col('tarea').find(t => t.id === b.dataset.hecha)); });
    raiz.querySelectorAll('[data-editar-tarea]').forEach(b => b.onclick = () => { const t = C.col('tarea').find(x => x.id === b.dataset.editarTarea); C.formTarea(t.lead, t); });
  };

  /* ================= MI BANDEJA ================= */
  C.vistas.bandeja = () => {
    const yo = C.yo(); const h = new Date().getHours();
    const mias = C.col('tarea').filter(t => t.responsable === yo.id && t.estado !== 'hecha').sort((a, b) => (a.vence || '').localeCompare(b.vence || ''));
    const venc = mias.filter(t => C.estadoVence(t) === 'vencida'), hoy = mias.filter(t => C.estadoVence(t) === 'hoy'), prox = mias.filter(t => C.estadoVence(t) === 'proxima').slice(0, 8);
    const misClientes = C.S.leads.filter(l => l.responsable === yo.id && l.estado === 'abierta');
    const sinAsignar = C.S.leads.filter(l => !l.responsable && l.estado === 'abierta');
    const pasados = C.col('evento').filter(x => x.tipo === 'traspaso' && x.resp_a === yo.id).sort((a, b) => b.creado.localeCompare(a.creado)).slice(0, 6);
    const ahora = new Date(), en7 = new Date(Date.now() + 7 * 864e5);
    const citas = C.col('cita').filter(c => (c.responsable === yo.id || C.esCoord()) && new Date(c.fecha) >= new Date(ahora.toDateString()) && new Date(c.fecha) <= en7 && !['cancelada'].includes(c.estado)).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 8);
    const sinMover = misClientes.filter(l => C.dias(l.etapa_desde) >= 7 && l.etapa !== 'cerrado').sort((a, b) => a.etapa_desde.localeCompare(b.etapa_desde)).slice(0, 6);
    const notifs = C.col('notificacion').filter(n => n.usuario === yo.id && !n.leida).slice(-5).reverse();
    const bloqueTareas = (titulo, lista, vacio) => `<div class="seccion"><h3>${titulo}<span class="chip">${lista.length}</span></h3>${lista.length ? lista.map(t => C.htmlTarea(t, true)).join('') : `<p class="mute peq" style="margin:0">${vacio}</p>`}</div>`;
    cont().innerHTML = `
      <div class="cabecera"><div><h1>${h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening'}, ${e(yo.nombre.split(' ')[0])}</h1>
        <p class="sub">${C.MESES[ahora.getMonth()]} ${ahora.getDate()} · ${e(C.ROLES[yo.rol])}, ${e(yo.area)}</p></div>
        <div class="acciones"><button class="btn" id="b-tarea">${I('tareas', 16)}New task</button><button class="btn primario" id="b-cont">${I('mas', 16)}New contact</button></div></div>
      <div class="rejilla g4" style="margin-bottom:16px">
        ${kpi('Overdue tasks', venc.length, venc.length ? 'Handle these first' : 'Up to date', venc.length ? 'baja' : 'sube')}
        ${kpi('Tasks for today', hoy.length, '')}
        ${kpi('My open customers', misClientes.length, C.dineroCorto(misClientes.reduce((s, l) => s + (Number(l.valor) || 0), 0)) + ' in opportunities')}
        ${kpi('Unassigned leads', sinAsignar.length, sinAsignar.length ? 'Need an owner' : 'All assigned', sinAsignar.length ? 'baja' : 'sube')}
      </div>
      <div class="bandeja">
        <div class="panel"><div class="ph"><h2>My tasks</h2><a href="#/tareas" class="peq">See all</a></div>
          ${bloqueTareas('Overdue', venc, 'You have no overdue tasks.')}${bloqueTareas('Today', hoy, 'Nothing due today.')}${bloqueTareas('Upcoming', prox, 'No upcoming tasks.')}</div>
        <div style="display:flex;flex-direction:column;gap:16px">
          ${notifs.length ? `<div class="panel"><div class="ph"><h2>For you</h2></div><div class="pb" style="padding-top:4px">${notifs.map(n => `<div class="item-lista" style="cursor:pointer" data-notif="${n.id}" data-lead="${n.lead || ''}">${I('campana', 16)}<div><div class="t">${e(n.texto)}</div><div class="s">${n.lead && C.lead(n.lead) ? e(C.lead(n.lead).nombre) + ' · ' : ''}${C.fRel(n.creado)}</div></div></div>`).join('')}</div></div>` : ''}
          <div class="panel"><div class="ph"><h2>Appointments in the next 7 days</h2><a href="#/calendario" class="peq">Calendar</a></div><div class="pb" style="padding-top:4px">
            ${citas.length ? citas.map(c => { const l = C.lead(c.lead); return `<div class="item-lista" style="cursor:pointer" data-ir="${c.lead}"><div class="lt-ico cita">${I('calendario')}</div><div style="flex:1"><div class="t">${e(l ? l.nombre : 'Customer')}</div><div class="s">${C.fFechaHora(c.fecha)} · ${e(C.CITA_TIPOS[c.tipo] || '')} · ${e(C.nomUsuario(c.responsable))}</div></div>${C.chipCita(c.estado)}</div>`; }).join('') : '<p class="mute peq">No appointments scheduled this week.</p>'}</div></div>
          <div class="panel"><div class="ph"><h2>Customers handed to you</h2></div><div class="pb" style="padding-top:4px">
            ${pasados.length ? pasados.map(x => { const l = C.lead(x.lead); return l ? `<div class="item-lista" style="cursor:pointer" data-ir="${l.id}"><div class="lt-ico traspaso">${I('traspaso')}</div><div><div class="t">${e(l.nombre)}</div><div class="s">From ${e(C.nomUsuario(x.autor))} · ${C.fRel(x.creado)}</div><div class="s" style="color:var(--ink2)">${e((x.texto || '').slice(0, 140))}</div></div></div>` : ''; }).join('') : '<p class="mute peq">Customers handed off to you by another team show up here.</p>'}</div></div>
          <div class="panel"><div class="ph"><h2>No activity in 7+ days</h2></div><div class="pb" style="padding-top:4px">
            ${sinMover.length ? sinMover.map(l => `<div class="item-lista" style="cursor:pointer" data-ir="${l.id}"><div class="avatar">${C.iniciales(l.nombre)}</div><div style="flex:1"><div class="t">${e(l.nombre)}</div><div class="s">${C.dias(l.etapa_desde)} days in ${e(C.etapaNom(l.etapa))}</div></div>${C.chipEtapa(l.etapa)}</div>`).join('') : '<p class="mute peq">All your customers have recent activity.</p>'}</div></div>
        </div></div>`;
    $('#b-tarea').onclick = () => C.formTarea(); $('#b-cont').onclick = () => C.nuevoContacto();
    C.enlazarTareas(cont());
    cont().querySelectorAll('[data-ir]').forEach(x => x.onclick = () => C.ir('contacto', x.dataset.ir));
    cont().querySelectorAll('[data-notif]').forEach(x => x.onclick = async () => { await SPE.api.reg(x.dataset.notif, 'notificacion', null, { leida: true }); await C.cargar(); C.pintarLateral(); if (x.dataset.lead) C.ir('contacto', x.dataset.lead); else C.render(); });
  };
  function kpi(et, v, d, cl) { return `<div class="panel kpi"><div class="et">${et}</div><div class="v">${v}</div>${d ? `<div class="d ${cl || 'mute'}">${d}</div>` : ''}</div>`; }
  C.kpi = kpi;

  /* ================= CONTACTOS ================= */
  const F = C.filtrosContactos = { q: '', etapa: '', estado: 'abierta', area: '', resp: '', sol: '', temp: '', canal: '', etiqueta: '', desde: '', hasta: '', orden: 'creado', dir: -1, pag: 0, sel: new Set(), lista: '' };
  const COLS = { telefono: 'Phone', etapa: 'Stage', responsable: 'Owner', area: 'Team', valor: 'Value', temperatura: 'Temperature', solucion: 'Service', ciudad: 'City', fuente: 'Source', creado: 'Created', actividad: 'Last activity' };
  let colsVis = JSON.parse(localStorage.getItem('ev_crm_cols') || 'null') || ['telefono', 'etapa', 'responsable', 'area', 'valor', 'temperatura', 'fuente', 'creado'];
  function ultimaActividad(l) {
    const p = C.ix.porLead[l.id] || {}; let u = l.creado;
    ['nota', 'evento', 'mensaje', 'tarea', 'cita'].forEach(c => (p[c] || []).forEach(r => { if (r.creado > u) u = r.creado; }));
    return u;
  }
  C.filtrarLeads = (f) => {
    const q = (f.q || '').toLowerCase(), qd = q.replace(/\D/g, '');
    return C.S.leads.filter(l => {
      if (f.estado && l.estado !== f.estado) return false; if (f.etapa && l.etapa !== f.etapa) return false; if (f.area && l.area !== f.area) return false;
      if (f.resp === '_yo' && l.responsable !== C.yo().id) return false; if (f.resp === '_sin' && l.responsable) return false;
      if (f.resp && !f.resp.startsWith('_') && l.responsable !== f.resp) return false;
      if (f.sol && C.solCorta(l.solucion) !== f.sol) return false; if (f.temp && l.temperatura !== f.temp) return false;
      if (f.canal && C.canalFuente(l) !== f.canal) return false; if (f.etiqueta && !l.etiquetas.includes(f.etiqueta)) return false;
      if (f.desde && l.creado.slice(0, 10) < f.desde) return false; if (f.hasta && l.creado.slice(0, 10) > f.hasta) return false;
      if (q && !((l.nombre || '').toLowerCase().includes(q) || (l.correo || '').toLowerCase().includes(q) || (l.ciudad || '').toLowerCase().includes(q) || (qd.length > 2 && String(l.telefono || '').replace(/\D/g, '').includes(qd)))) return false;
      return true;
    });
  };
  C.vistas.contactos = () => {
    const listas = C.col('lista').filter(x => x.autor === C.yo().id || x.publica);
    let filas = C.filtrarLeads(F);
    const val = (l, k) => k === 'valor' ? Number(l.valor) || 0 : k === 'responsable' ? C.nomUsuario(l.responsable) : k === 'etapa' ? C.ETAPAS.indexOf(l.etapa) : k === 'actividad' ? ultimaActividad(l) : k === 'fuente' ? C.fuente(l) : String(l[k] || '').toLowerCase();
    filas.sort((a, b) => { const x = val(a, F.orden), y = val(b, F.orden); return (x > y ? 1 : x < y ? -1 : 0) * F.dir; });
    const total = filas.length, POR = 50, pags = Math.max(1, Math.ceil(total / POR)); F.pag = Math.min(F.pag, pags - 1);
    const pagina = filas.slice(F.pag * POR, F.pag * POR + POR);
    const sols = [...new Set(C.S.leads.map(l => C.solCorta(l.solucion)))].filter(x => x !== '—').sort();
    const canales = [...new Set(C.S.leads.map(C.canalFuente))].sort();
    const celda = (l, k) => {
      switch (k) {
        case 'telefono': return `<td class="col-opc nw">${e(l.telefono)}</td>`; case 'etapa': return `<td>${C.chipEtapa(l.etapa)}${l.estado !== 'abierta' ? ' ' + C.chipEstado(l.estado) : ''}</td>`;
        case 'responsable': return `<td class="col-opc">${l.responsable ? e(C.nomUsuario(l.responsable)) : '<span class="mute">Unassigned</span>'}</td>`; case 'area': return `<td class="col-opc">${e(l.area || '—')}</td>`;
        case 'valor': return `<td class="col-opc der">${l.valor ? C.dineroCorto(l.valor) : '<span class="mute">—</span>'}</td>`; case 'temperatura': return `<td class="col-opc">${C.chipTemp(l.temperatura)}</td>`;
        case 'solucion': return `<td class="col-opc">${e(C.solCorta(l.solucion))}</td>`; case 'ciudad': return `<td class="col-opc">${e(l.ciudad || '—')}</td>`;
        case 'fuente': return `<td class="col-opc peq">${e(C.fuente(l))}</td>`; case 'creado': return `<td class="col-opc peq mute">${C.fFecha(l.creado)}</td>`;
        case 'actividad': return `<td class="col-opc peq mute">${C.fRel(ultimaActividad(l))}</td>`;
      }
    };
    cont().innerHTML = `
      <div class="cabecera"><div><h1>Contacts</h1><p class="sub">${total} of ${C.S.leads.length} customers</p></div>
        <div class="acciones"><button class="btn ocultar-movil" id="b-dup">${I('unir', 16)}Duplicates</button><button class="btn ocultar-movil" id="b-cols">${I('lista', 16)}Columns</button>
        <button class="btn" id="b-exp">${I('bajar', 16)}Export</button><button class="btn primario" id="b-nuevo">${I('mas', 16)}New contact</button></div></div>
      <div class="listas"><button data-lista="" class="${!F.lista ? 'activo' : ''}">All</button><button data-lista="_mios" class="${F.lista === '_mios' ? 'activo' : ''}">My customers</button>
        <button data-lista="_calientes" class="${F.lista === '_calientes' ? 'activo' : ''}">Hot</button><button data-lista="_sin" class="${F.lista === '_sin' ? 'activo' : ''}">Unassigned</button>
        ${listas.map(x => `<button data-lista="${x.id}" class="${F.lista === x.id ? 'activo' : ''}">${e(x.nombre)}</button>`).join('')}
        <button id="b-guardar-lista" title="Save current filters as a list">${I('mas', 14)}Save list</button></div>
      <div class="panel">
        ${F.sel.size ? `<div class="masivo"><b>${F.sel.size} seleccionados</b><button class="btn chico" data-m="etapa">Change stage</button><button class="btn chico" data-m="asignar">Assign</button>
          <button class="btn chico" data-m="etiqueta">Tag</button><button class="btn chico" data-m="quitar">Remove tag</button><button class="btn chico" data-m="tarea">Create task</button><button class="btn chico" data-m="exportar">Export</button><button class="btn chico" data-m="limpiar">Clear selection</button></div>` : ''}
        <div class="filtros">
          <input id="f-q" placeholder="Filter by name, phone, email or city" value="${e(F.q)}" style="flex:1;min-width:200px;max-width:none">
          <select data-f="etapa">${C.opciones(Object.fromEntries(C.ETAPAS.map(k => [k, C.etapaNom(k)])), F.etapa, 'All stages')}</select>
          <select data-f="estado">${C.opciones(C.ESTADOS, F.estado, 'All statuses')}</select>
          <select data-f="resp"><option value="">All owners</option><option value="_yo"${F.resp === '_yo' ? ' selected' : ''}>My customers</option><option value="_sin"${F.resp === '_sin' ? ' selected' : ''}>Unassigned</option>${C.S.usuarios.map(u => `<option value="${u.id}"${F.resp === u.id ? ' selected' : ''}>${e(u.nombre)}</option>`).join('')}</select>
          <select data-f="area">${C.opciones(C.AREAS, F.area, 'All teams')}</select>
          <select data-f="sol">${C.opciones(sols, F.sol, 'All services')}</select>
          <select data-f="temp">${C.opciones(C.TEMP, F.temp, 'Temperature')}</select>
          <select data-f="canal">${C.opciones(canales, F.canal, 'All sources')}</select>
          <select data-f="etiqueta">${C.opciones(C.nombresEtiquetas(), F.etiqueta, 'Tag')}</select>
          <input type="date" data-f="desde" value="${F.desde}" title="Created from"><input type="date" data-f="hasta" value="${F.hasta}" title="Created to">
          <button class="btn plano chico" id="f-limpiar">Clear</button>
        </div>
        <div class="tabla-env"><table class="tabla"><thead><tr><th style="width:36px"><input type="checkbox" id="sel-todo" ${pagina.length && pagina.every(l => F.sel.has(l.id)) ? 'checked' : ''}></th>
          <th class="ord" data-o="nombre">Name${F.orden === 'nombre' ? (F.dir > 0 ? ' ↑' : ' ↓') : ''}</th>${colsVis.map(k => `<th class="ord ${k === 'etapa' ? '' : 'col-opc'} ${k === 'valor' ? 'der' : ''}" data-o="${k}">${COLS[k]}${F.orden === k ? (F.dir > 0 ? ' ↑' : ' ↓') : ''}</th>`).join('')}</tr></thead>
          <tbody>${pagina.map(l => `<tr class="clic ${F.sel.has(l.id) ? 'sel' : ''}" data-id="${l.id}"><td><input type="checkbox" data-sel="${l.id}" ${F.sel.has(l.id) ? 'checked' : ''}></td>
            <td><div style="display:flex;gap:10px;align-items:center"><div class="avatar">${C.iniciales(l.nombre)}</div><div style="min-width:0"><div class="nom">${e(l.nombre)}</div><div class="peq mute">${e(l.ciudad || '')}${l.etiquetas.length ? ' · ' + e(l.etiquetas.slice(0, 2).join(', ')) : ''}</div></div></div></td>
            ${colsVis.map(k => celda(l, k)).join('')}</tr>`).join('')}</tbody></table>
          ${!pagina.length ? `<div class="vacio">${I('contactos')}<h3>No customers match these filters</h3><p>Change or clear the filters.</p></div>` : ''}</div>
        <div class="paginas"><span>Showing ${total ? F.pag * POR + 1 : 0}–${Math.min(total, F.pag * POR + POR)} of ${total}</span>
          <span class="acciones"><button class="btn chico" id="p-ant" ${F.pag === 0 ? 'disabled' : ''}>${I('izq', 14)}Previous</button><button class="btn chico" id="p-sig" ${F.pag >= pags - 1 ? 'disabled' : ''}>Next${I('der', 14)}</button></span></div>
      </div>`;
    const re = () => C.vistas.contactos();
    let tq; $('#f-q').oninput = ev => { clearTimeout(tq); tq = setTimeout(() => { F.q = ev.target.value; F.pag = 0; re(); const i = $('#f-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    cont().querySelectorAll('[data-f]').forEach(s => s.onchange = () => { F[s.dataset.f] = s.value; F.pag = 0; F.lista = ''; re(); });
    $('#f-limpiar').onclick = () => { Object.assign(F, { q: '', etapa: '', estado: '', area: '', resp: '', sol: '', temp: '', canal: '', etiqueta: '', desde: '', hasta: '', lista: '', pag: 0 }); re(); };
    cont().querySelectorAll('th.ord').forEach(th => th.onclick = () => { if (F.orden === th.dataset.o) F.dir *= -1; else { F.orden = th.dataset.o; F.dir = 1; } re(); });
    cont().querySelectorAll('tr.clic').forEach(tr => tr.onclick = ev => { if (ev.target.closest('input')) return; C.ir('contacto', tr.dataset.id); });
    cont().querySelectorAll('[data-sel]').forEach(c => c.onchange = () => { c.checked ? F.sel.add(c.dataset.sel) : F.sel.delete(c.dataset.sel); re(); });
    $('#sel-todo').onchange = ev => { pagina.forEach(l => ev.target.checked ? F.sel.add(l.id) : F.sel.delete(l.id)); re(); };
    $('#p-ant').onclick = () => { F.pag--; re(); }; $('#p-sig').onclick = () => { F.pag++; re(); };
    $('#b-nuevo').onclick = () => C.nuevoContacto();
    $('#b-exp').onclick = () => exportar(filas);
    $('#b-dup').onclick = duplicados;
    $('#b-cols').onclick = () => C.dialogo('Visible columns', Object.entries(COLS).map(([k, t]) => `<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" name="${k}" ${colsVis.includes(k) ? 'checked' : ''}> ${t}</label>`).join(''), {
      ok: 'Apply', alGuardar: d => { colsVis = Object.keys(COLS).filter(k => d[k]); localStorage.setItem('ev_crm_cols', JSON.stringify(colsVis)); re(); }
    });
    cont().querySelectorAll('[data-lista]').forEach(b => b.onclick = () => {
      const v = b.dataset.lista; Object.assign(F, { q: '', etapa: '', estado: 'abierta', area: '', resp: '', sol: '', temp: '', canal: '', etiqueta: '', desde: '', hasta: '', pag: 0, lista: v });
      if (v === '_mios') F.resp = '_yo'; if (v === '_calientes') F.temp = 'caliente'; if (v === '_sin') F.resp = '_sin';
      const lg = C.col('lista').find(x => x.id === v); if (lg) Object.assign(F, lg.filtros, { lista: v });
      re();
    });
    $('#b-guardar-lista').onclick = () => C.dialogo('Save list', `<div class="campo"><label>List name *</label><input name="nombre" required placeholder="e.g. Hot leads Owensboro"></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="publica"> Visible to the whole team</label>`, {
      alGuardar: d => { const { sel, pag, lista, ...filtros } = F; return C.guardarReg(null, 'lista', null, { nombre: d.nombre, publica: !!d.publica, filtros }, 'List saved'); }
    });
    cont().querySelectorAll('[data-m]').forEach(b => b.onclick = () => masiva(b.dataset.m));
  };
  function exportar(filas) {
    C.csv('contactos-star-peak-' + C.hoyISO() + '.csv', [['Name', 'Phone', 'Email', 'City', 'Service', 'Insurance', 'Stage', 'Status', 'Team', 'Owner', 'Value', 'Probability', 'Temperature', 'Source', 'Tags', 'Created'],
      ...filas.map(l => [l.nombre, l.telefono, l.correo, l.ciudad, l.solucion, l.factura, C.etapaNom(l.etapa), C.ESTADOS[l.estado], l.area, C.nomUsuario(l.responsable), l.valor, l.probabilidad, C.TEMP[l.temperatura] || '', C.fuente(l), l.etiquetas.join(', '), C.fFecha(l.creado)])]);
  }
  function masiva(acc) {
    const ids = [...F.sel]; if (acc === 'limpiar') { F.sel.clear(); return C.render(); }
    if (acc === 'exportar') return exportar(ids.map(C.lead).filter(Boolean));
    const fin = async (fn, ok) => { for (const id of ids) await fn(id); F.sel.clear(); await C.recargar(); C.avisar(ok); };
    if (acc === 'etapa') C.dialogo('Change stage to ' + ids.length + ' customers', `<div class="campo"><label>Stage</label><select name="etapa">${C.opcEtapas('contactado')}</select></div>`, { ok: 'Apply', alGuardar: d => fin(id => SPE.api.lead(id, { etapa: d.etapa }), 'Stage updated') });
    if (acc === 'asignar') C.dialogo('Assign ' + ids.length + ' customers', `<div class="fila"><div class="campo"><label>Team</label><select name="area">${C.opciones(C.AREAS, 'Sales')}</select></div><div class="campo"><label>Owner</label><select name="responsable">${C.opcUsuarios('')}</select></div></div>`, {
      ok: 'Assign', alGuardar: async d => { await C.notificar(d.responsable, null, C.yo().nombre + ' assigned you ' + ids.length + ' customers'); return fin(id => SPE.api.lead(id, { area: d.area, responsable: d.responsable }), 'Assigned customers'); }
    });
    if (acc === 'etiqueta' || acc === 'quitar') C.dialogo((acc === 'etiqueta' ? 'Add' : 'Remove') + ' etiqueta', `<div class="campo"><label>Tag</label><input name="et" list="lst-et" required><datalist id="lst-et">${C.nombresEtiquetas().map(x => `<option value="${e(x)}">`).join('')}</datalist></div>`, {
      ok: 'Apply', alGuardar: async d => {
        if (acc === 'etiqueta' && !C.nombresEtiquetas().includes(d.et)) await SPE.api.reg(null, 'etiqueta', null, { nombre: d.et });
        return fin(id => { const l = C.lead(id); const et = acc === 'etiqueta' ? [...new Set([...l.etiquetas, d.et])] : l.etiquetas.filter(x => x !== d.et); return SPE.api.lead(id, { etiquetas: et }); }, 'Tags updated');
      }
    });
    if (acc === 'tarea') C.dialogo('Create task for ' + ids.length + ' customers', `<div class="campo"><label>Title *</label><input name="titulo" required></div>
      <div class="fila"><div class="campo"><label>Type</label><select name="tipo">${C.opciones(C.TAREA_TIPOS, 'llamar')}</select></div><div class="campo"><label>Due</label><input type="datetime-local" name="vence" value="${C.localInput(new Date(Date.now() + 864e5).toISOString())}"></div></div>
      <div class="campo"><label>Owner</label><select name="responsable"><option value="">Each customer's owner</option>${C.opcUsuarios('', null)}</select></div>`, {
      ok: 'Create tasks', alGuardar: d => fin(id => SPE.api.reg(null, 'tarea', id, { titulo: d.titulo, tipo: d.tipo, vence: C.deInput(d.vence), prioridad: 'media', estado: 'pendiente', responsable: d.responsable || C.lead(id).responsable || C.yo().id }), 'Tasks created')
    });
  }
  function duplicados() {
    const g = {}; C.S.leads.forEach(l => { const t = C.tel10(l.telefono); if (t.length === 10) (g['t' + t] = g['t' + t] || []).push(l); if (l.correo) (g['c' + l.correo.toLowerCase()] = g['c' + l.correo.toLowerCase()] || []).push(l); });
    const grupos = Object.values(g).filter(x => x.length > 1).map(x => [...new Map(x.map(l => [l.id, l])).values()]).filter(x => x.length > 1);
    const vistos = new Set(); const unicos = grupos.filter(x => { const k = x.map(l => l.id).sort().join(); if (vistos.has(k)) return false; vistos.add(k); return true; });
    C.dialogo('Possible duplicates', unicos.length ? unicos.map(gr => `<div class="panel" style="margin-bottom:12px"><div class="pb">${gr.map((l, i) => `<div class="item-lista"><div style="flex:1"><div class="t">${e(l.nombre)}</div><div class="s">${e(l.telefono)} · ${e(l.correo || '')} · ${C.fFecha(l.creado)} · ${e(C.etapaNom(l.etapa))}</div></div>
      ${i > 0 && C.esCoord() ? `<button class="btn chico" data-unir="${gr[0].id}|${l.id}">${I('unir', 14)}Merge with the first</button>` : i === 0 ? '<span class="chip">Main</span>' : ''}</div>`).join('')}</div></div>`).join('')
      : `<div class="vacio">${I('ok')}<h3>No duplicates</h3><p>No customers share a phone or email.</p></div>`, {
      ok: false, cancelar: 'Close', ancho: true, alMontar: d => d.querySelectorAll('[data-unir]').forEach(b => b.onclick = async () => {
        const [a, x] = b.dataset.unir.split('|');
        if (await C.confirmar('Merge records', 'The duplicate\'s history, notes and tasks move to the main record. Continue?', 'Merge')) { d.cerrar(); C.fusionar(a, x); }
      })
    });
  }

  /* ================= FICHA DEL CLIENTE ================= */
  let pestFicha = 'actividad', pestMovil = 'resumen';
  C.vistas.contacto = id => {
    const l = C.lead(id);
    if (!l) { cont().innerHTML = `<div class="panel vacio">${I('usuario')}<h3>Customer not found</h3><p><a href="#/contactos">Back to contacts</a></p></div>`; return; }
    const tareas = C.deLead('tarea', id).sort((a, b) => (a.estado === 'hecha') - (b.estado === 'hecha') || (a.vence || '').localeCompare(b.vence || ''));
    const citas = C.deLead('cita', id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const idxEt = C.ETAPAS.indexOf(l.etapa);
    const wa = C.wa(l.telefono, 'Hi ' + (l.nombre || '').split(' ')[0] + ', this is ' + C.yo().nombre.split(' ')[0] + ' from Elevatus Construction.');
    const campos = C.col('campo');
    const p = l.proyecto || {};
    const resumen = `
      <div class="panel"><div class="seccion" style="border:0"><h3>Opportunity <button class="btn chico plano" id="b-edit-op">${I('editar', 14)}Edit</button></h3>
        <dl class="dl"><dt>Status</dt><dd>${C.chipEstado(l.estado)}${l.motivo ? `<div class="peq mute">${e(l.motivo)}</div>` : ''}</dd>
        <dt>Estimated value</dt><dd>${l.valor ? C.dinero(l.valor) : '<span class="mute">No value</span>'}</dd>
        <dt>Probability</dt><dd>${l.probabilidad != null ? l.probabilidad : C.etapaProb(l.etapa)}%</dd>
        <dt>Expected close</dt><dd>${l.cierre ? C.fFecha(l.cierre) : '—'}</dd>
        <dt>Time in stage</dt><dd>${C.dias(l.etapa_desde)} days</dd></dl></div>
      <div class="seccion"><h3>Owner <button class="btn chico plano" id="b-tras">${I('traspaso', 14)}Hand off</button></h3>
        <div style="display:flex;gap:10px;align-items:center"><div class="avatar g">${l.responsable ? C.iniciales(C.nomUsuario(l.responsable)) : I('usuario', 18)}</div><div><div class="neg">${e(C.nomUsuario(l.responsable))}</div><div class="peq mute">Team: ${e(l.area || '—')}</div></div></div></div>
      <div class="seccion"><h3>Contact details <button class="btn chico plano" id="b-edit-c">${I('editar', 14)}Edit</button></h3>
        <dl class="dl"><dt>Phone</dt><dd>${e(l.telefono)}</dd><dt>Email</dt><dd>${e(l.correo || '—')}</dd><dt>City</dt><dd>${e(l.ciudad || '—')}</dd>
        <dt>Source</dt><dd>${e(C.canalFuente(l))}</dd>${l.tracking && l.tracking.utm_campaign ? `<dt>Campaign</dt><dd class="peq">${e(l.tracking.utm_campaign)}</dd>` : ''}${l.tracking && l.tracking.utm_content ? `<dt>Ad</dt><dd class="peq">${e(l.tracking.utm_content)}</dd>` : ''}
        <dt>Created</dt><dd>${C.fFechaHora(l.creado)}</dd></dl></div>
      <div class="seccion"><h3>Job</h3><dl class="dl"><dt>Service</dt><dd>${e(C.solCorta(l.solucion))}</dd><dt>Property type</dt><dd>${e(l.inmueble || '—')}</dd>
        <dt>Insurance claim</dt><dd>${e(l.factura || '—')}</dd><dt>Timeline</dt><dd>${e(l.plazo || '—')}</dd>
        ${campos.map(c => `<dt>${e(c.nombre)}</dt><dd>${e(p[c.clave] || '—')}</dd>`).join('')}</dl></div>
      <div class="seccion"><h3>Tags <button class="btn chico plano" id="b-etq">${I('etiqueta', 14)}Edit</button></h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${l.etiquetas.length ? l.etiquetas.map(t => `<span class="chip tag">${e(t)}</span>`).join('') : '<span class="mute peq">No tags</span>'}</div></div></div>`;
    const colDer = `
      <div class="panel"><div class="ph"><h2>Tasks</h2><button class="btn chico" id="b-n-tarea">${I('mas', 14)}Task</button></div><div class="pb" style="padding-top:2px;padding-bottom:6px">
        ${tareas.length ? tareas.map(t => C.htmlTarea(t)).join('') : '<p class="mute peq">No tasks. Create the next step so you don\'t lose the customer.</p>'}</div></div>
      <div class="panel"><div class="ph"><h2>Appointments</h2><button class="btn chico" id="b-n-cita">${I('mas', 14)}Appointment</button></div><div class="pb" style="padding-top:2px">
        ${citas.length ? citas.map(c => `<div class="item-lista"><div class="lt-ico cita">${I('calendario')}</div><div style="flex:1;min-width:0;cursor:pointer" data-cita="${c.id}"><div class="t">${e(C.CITA_TIPOS[c.tipo] || 'Appointment')} · ${C.fFechaHora(c.fecha)}</div><div class="s">${e(c.direccion || '')} · ${e(C.nomUsuario(c.responsable))}</div>
          ${['programada', 'confirmada', 'reprogramada'].includes(c.estado) && new Date(c.fecha) < new Date(Date.now() + 864e5) ? `<div class="mini-acc"><button data-asis="${c.id}|asistio">Showed up</button><button data-asis="${c.id}|no_asistio">No-show</button></div>` : ''}</div>${C.chipCita(c.estado)}</div>`).join('') : '<p class="mute peq">No appointments scheduled.</p>'}</div></div>`;
    cont().innerHTML = `
      <div style="margin-bottom:12px"><a href="#/contactos" class="peq" style="display:inline-flex;gap:4px;align-items:center">${I('izq', 14)}Contacts</a></div>
      <div class="panel" style="margin-bottom:16px">
        <div class="ficha-cab"><div class="avatar xg">${C.iniciales(l.nombre)}</div>
          <div class="datos"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h1>${e(l.nombre)}</h1>${C.chipTemp(l.temperatura)}${l.estado !== 'abierta' ? C.chipEstado(l.estado) : ''}</div>
            <div class="linea"><span>${I('telefono', 15)}${e(l.telefono)}</span>${l.correo ? `<span>${I('correo', 15)}${e(l.correo)}</span>` : ''}${l.ciudad ? `<span>${I('lugar', 15)}${e(l.ciudad)}</span>` : ''}
            <span>${I('usuario', 15)}${e(C.nomUsuario(l.responsable))} · ${e(l.area || '')}</span></div></div>
          <div class="acciones">${wa ? `<a class="btn" href="${wa}" target="_blank" rel="noopener">${I('chat', 16)}WhatsApp</a>` : ''}<a class="btn ocultar-movil" href="tel:${e(String(l.telefono).replace(/[^\d+]/g, ''))}">${I('telefono', 16)}Call</a>
            <button class="btn" id="b-mas">${I('menu', 16)}More</button></div></div>
        <div class="avance ${l.estado}">${C.ETAPAS.map((k, i) => `<button data-etapa="${k}" class="${i < idxEt ? 'hecha' : i === idxEt ? 'actual' : ''}" title="Mover a ${e(C.etapaNom(k))}">${e(C.etapaNom(k))}</button>`).join('')}</div>
      </div>
      <div class="pestanas ficha-pest-movil" style="display:none;margin-bottom:12px;background:#fff;border:1px solid var(--line);border-radius:8px">
        ${[['resumen', 'Summary'], ['actividad', 'Activity'], ['tareas', 'Tasks and appointments']].map(([k, t]) => `<button data-pm="${k}" class="${pestMovil === k ? 'activo' : ''}">${t}</button>`).join('')}</div>
      <div class="ficha">
        <div class="col1" data-pm-col="resumen">${resumen}</div>
        <div class="col2 panel" data-pm-col="actividad">
          <div class="pestanas">${[['actividad', 'All activity'], ['nota', 'Notes'], ['mensaje', 'Messages'], ['cambios', 'Changes']].map(([k, t]) => `<button data-pf="${k}" class="${pestFicha === k ? 'activo' : ''}">${t}</button>`).join('')}</div>
          <div class="compositor"><textarea id="nota-txt" placeholder="Write a note. Use @ to mention a teammate."></textarea>
            <div class="pie"><div class="acciones"><button class="btn chico" id="b-llamada">${I('telefono', 14)}Log call</button><button class="btn chico" id="b-archivo">${I('archivo', 14)}Attach</button></div>
            <div class="acciones"><select class="control" id="nota-men" style="height:30px;width:auto;font-size:12.5px"><option value="">Notify...</option>${C.S.usuarios.filter(u => u.activo && u.id !== C.yo().id).map(u => `<option value="${u.id}">${e(u.nombre)}</option>`).join('')}</select>
            <button class="btn primario chico" id="b-nota">Save note</button></div></div></div>
          <div class="linea-tiempo" id="lt"></div></div>
        <div class="col3" data-pm-col="tareas" style="display:flex;flex-direction:column;gap:16px">${colDer}</div>
      </div>`;
    pintarLineaTiempo(l);
    // pestañas en celular
    const movil = matchMedia('(max-width:980px)').matches;
    if (movil) {
      $('.ficha-pest-movil').style.display = 'flex';
      const ap = () => cont().querySelectorAll('[data-pm-col]').forEach(c => c.style.display = c.dataset.pmCol === pestMovil ? (c.classList.contains('col3') ? 'flex' : 'block') : 'none');
      ap(); cont().querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { pestMovil = b.dataset.pm; cont().querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('activo', x === b)); ap(); });
    }
    cont().querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { pestFicha = b.dataset.pf; cont().querySelectorAll('[data-pf]').forEach(x => x.classList.toggle('activo', x === b)); pintarLineaTiempo(l); });
    cont().querySelectorAll('[data-etapa]').forEach(b => b.onclick = () => C.moverEtapa(id, b.dataset.etapa));
    $('#b-edit-op').onclick = () => C.editarOportunidad(id);
    $('#b-tras').onclick = () => C.traspasar(id);
    $('#b-edit-c').onclick = () => editarContacto(l);
    $('#b-etq').onclick = () => editarEtiquetas(l);
    $('#b-n-tarea').onclick = () => C.formTarea(id);
    $('#b-n-cita').onclick = () => C.formCita(id);
    $('#b-llamada').onclick = () => C.formLlamada(id);
    $('#b-archivo').onclick = () => C.formArchivo(id);
    C.enlazarTareas(cont());
    cont().querySelectorAll('[data-cita]').forEach(x => x.onclick = () => C.formCita(id, null, C.col('cita').find(c => c.id === x.dataset.cita)));
    cont().querySelectorAll('[data-asis]').forEach(b => b.onclick = async () => {
      const [cid, est] = b.dataset.asis.split('|'); const c = C.col('cita').find(x => x.id === cid);
      await SPE.api.reg(cid, 'cita', id, { estado: est });
      await C.evento(id, { tipo: 'cita', texto: (C.CITA_TIPOS[c.tipo] || 'Appointment') + ': ' + C.CITA_ESTADOS[est].toLowerCase() });
      if (est === 'asistio' && c.tipo === 'visita' && C.ETAPAS.indexOf(l.etapa) < 3) await SPE.api.lead(id, { etapa: 'visita' });
      await C.recargar(); C.avisar('Appointment marked: ' + C.CITA_ESTADOS[est]);
    });
    const txt = $('#nota-txt');
    txt.oninput = () => { const m = txt.value.match(/@(\w+)$/); if (m) { const u = C.S.usuarios.find(x => x.nombre.toLowerCase().startsWith(m[1].toLowerCase())); if (u) $('#nota-men').value = u.id; } };
    $('#b-nota').onclick = async () => {
      const t = txt.value.trim(); if (!t) { txt.focus(); return; }
      const men = $('#nota-men').value;
      await SPE.api.reg(null, 'nota', id, { texto: t, mencion: men || null, fijada: false });
      if (men) await C.notificar(men, id, C.yo().nombre + ' mentioned you: ' + t.slice(0, 90));
      await C.recargar(); C.avisar('Note saved');
    };
    $('#b-mas').onclick = ev => C.menuFlot(ev.currentTarget, [
      { texto: 'Hand off to another team', icono: 'traspaso', accion: () => C.traspasar(id) },
      { texto: 'Schedule appointment', icono: 'calendario', accion: () => C.formCita(id) },
      { texto: 'Create task', icono: 'tareas', accion: () => C.formTarea(id) },
      { texto: 'Edit opportunity', icono: 'editar', accion: () => C.editarOportunidad(id) },
      l.estado === 'abierta' ? { texto: 'Mark as lost', icono: 'x', accion: () => C.marcarPerdida(id) } : { texto: 'Reopen opportunity', icono: 'flecha', accion: () => C.guardarLead(id, { estado: 'abierta', motivo: '' }, 'Opportunity reopened') },
      { texto: 'Request Google review', icono: 'estrella', accion: () => C.solicitarResena(id) }
    ]);
  };
  function pintarLineaTiempo(l) {
    const id = l.id; let items = [];
    const ev = C.deLead('evento', id), tras = ev.filter(x => x.tipo === 'traspaso');
    if (pestFicha === 'actividad' || pestFicha === 'nota') C.deLead('nota', id).forEach(n => items.push({ t: 'nota', f: n.creado, r: n }));
    if (pestFicha === 'actividad' || pestFicha === 'mensaje') C.deLead('mensaje', id).forEach(m => items.push({ t: 'mensaje', f: m.fecha || m.creado, r: m }));
    if (pestFicha === 'actividad' || pestFicha === 'cambios') ev.forEach(x => {
      if (x.tipo === 'asignacion' && tras.some(t => Math.abs(new Date(t.creado) - new Date(x.creado)) < 20000)) return;
      items.push({ t: 'evento', f: x.creado, r: x });
    });
    if (pestFicha === 'actividad') {
      C.deLead('tarea', id).forEach(t => { items.push({ t: 'tareaNueva', f: t.creado, r: t }); if (t.estado === 'hecha') items.push({ t: 'tareaHecha', f: t.hecha_en || t.actualizado, r: t }); });
      C.deLead('cita', id).forEach(c => items.push({ t: 'citaNueva', f: c.creado, r: c }));
      if (l.notas_viejas) items.push({ t: 'bot', f: l.creado, r: { texto: l.notas_viejas } });
    }
    if (pestFicha === 'mensaje' && l.notas_viejas) items.push({ t: 'bot', f: l.creado, r: { texto: l.notas_viejas } });
    items.sort((a, b) => b.f.localeCompare(a.f));
    const fij = items.filter(x => x.t === 'nota' && x.r.fijada); items = [...fij, ...items.filter(x => !(x.t === 'nota' && x.r.fijada))];
    const lt = $('#lt');
    if (!items.length) { lt.innerHTML = `<div class="vacio">${I(pestFicha === 'mensaje' ? 'chat' : 'nota')}<h3>${pestFicha === 'mensaje' ? 'No messages logged' : 'No activity'}</h3><p>${pestFicha === 'mensaje' ? 'When the team writes by WhatsApp, SMS or email from the CRM, it will show up here.' : 'Everything that happens with this customer is logged here.'}</p></div>`; return; }
    const quien = a => a ? e(C.nomUsuario(a)) : 'System';
    lt.innerHTML = items.map(({ t, f, r }) => {
      if (t === 'nota') return `<div class="lt-item ${r.fijada ? 'fijada' : ''}"><div class="lt-ico nota">${I('nota')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>${quien(r.autor)}</b> left a note${r.fijada ? ' · <b>Pinned</b>' : ''}${r.mencion ? ' for ' + e(C.nomUsuario(r.mencion)) : ''}</span><span class="f">${C.fFechaHora(f)}</span></div>
        <div class="lt-texto caja">${e(r.texto)}</div>${r.autor === C.yo().id || C.esAdmin() ? `<div class="mini-acc"><button data-fijar="${r.id}">${r.fijada ? 'Unpin' : 'Pin'}</button><button data-edn="${r.id}">Edit</button><button data-brn="${r.id}">Delete</button></div>` : ''}</div></div>`;
      if (t === 'mensaje') return `<div class="lt-item"><div class="lt-ico mensaje">${I(r.canal === 'instagram' ? 'instagram' : r.canal === 'correo' ? 'correo' : 'chat')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>${r.autor_tipo === 'bot' ? 'Assistant' : r.autor_tipo === 'cliente' ? e(l.nombre) : quien(r.autor)}</b> · ${r.direccion === 'entrante' ? 'message received' : 'message sent'} by ${e(r.canal === 'correo' ? 'correo' : r.canal === 'instagram' ? 'Instagram' : 'WhatsApp')}</span><span class="f">${C.fFechaHora(f)}</span></div><div class="lt-texto">${e(r.texto)}</div></div></div>`;
      if (t === 'bot') return `<div class="lt-item"><div class="lt-ico mensaje">${I('chat')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>Assistant</b> · conversation summary</span><span class="f">${C.fFechaHora(f)}</span></div><div class="lt-texto caja">${e(r.texto)}</div></div></div>`;
      if (t === 'tareaNueva') return `<div class="lt-item"><div class="lt-ico tarea">${I('tareas')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>${quien(r.autor)}</b> created the task <b>${e(r.titulo)}</b> for ${e(C.nomUsuario(r.responsable))} · due ${C.fFechaHora(r.vence)}</span><span class="f">${C.fFechaHora(f)}</span></div></div></div>`;
      if (t === 'citaNueva') return `<div class="lt-item"><div class="lt-ico cita">${I('calendario')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>${quien(r.autor)}</b> scheduled ${e((C.CITA_TIPOS[r.tipo] || 'cita').toLowerCase())} for ${C.fFechaHora(r.fecha)} con ${e(C.nomUsuario(r.responsable))} · ${C.chipCita(r.estado)}</span><span class="f">${C.fFechaHora(f)}</span></div></div></div>`;
      if (t === 'tareaHecha') return `<div class="lt-item"><div class="lt-ico tarea">${I('tareas')}</div><div class="lt-cuerpo"><div class="lt-cab"><span><b>${quien(r.hecha_por || r.responsable)}</b> completed the task: ${e(r.titulo)}</span><span class="f">${C.fFechaHora(f)}</span></div></div></div>`;
      const x = r; let ic = 'flecha', cl = '', txt = '';
      switch (x.tipo) {
        case 'creacion': ic = 'mas'; txt = `The contact was created. ${e(x.texto || '')}`; break;
        case 'etapa': ic = 'pipeline'; cl = 'etapa'; txt = `<b>${quien(x.autor)}</b> moved from ${C.chipEtapa(x.de)} a ${C.chipEtapa(x.a)}`; break;
        case 'estado': ic = x.a === 'perdida' ? 'x' : 'ok'; cl = x.a === 'perdida' ? 'estado' : 'etapa'; txt = `<b>${quien(x.autor)}</b> marked the opportunity as <b>${e((C.ESTADOS[x.a] || x.a).toLowerCase())}</b>${x.motivo && x.a !== 'abierta' ? ' · motivo: ' + e(x.motivo) : ''}`; break;
        case 'asignacion': ic = 'usuario'; txt = `<b>${quien(x.autor)}</b> assigned to <b>${e(C.nomUsuario(x.resp_a))}</b>${x.area_a !== x.area_de ? ' (team ' + e(x.area_a || '') + ')' : ''}`; break;
        case 'traspaso': ic = 'traspaso'; cl = 'traspaso'; txt = `<b>${quien(x.autor)}</b> handed the customer from ${e(x.area_de || '—')} a <b>${e(x.area_a)}</b> · ${e(C.nomUsuario(x.resp_a))}<div class="lt-texto caja">${e(x.texto || '')}</div>`; break;
        case 'llamada': ic = 'telefono'; txt = `<b>${quien(x.autor)}</b> logged a call · <b>${e(x.resultado || '')}</b><div class="lt-texto">${e(x.texto || '')}</div>`; break;
        case 'archivo': ic = 'archivo'; txt = `<b>${quien(x.autor)}</b> attached <a href="${e(x.url)}" target="_blank" rel="noopener">${e(x.texto)}</a>${x.valor ? ' · ' + C.dinero(x.valor) : ''}`; break;
        case 'cita': ic = 'calendario'; cl = 'cita'; txt = `${quien(x.autor)} · ${e(x.texto || '')}`; break;
        case 'resena': ic = 'estrella'; txt = `<b>${quien(x.autor)}</b> ${e(x.texto || 'requested the Google review')}`; break;
        case 'fusion': ic = 'unir'; txt = `<b>${quien(x.autor)}</b> merged a duplicate record`; break;
        default: ic = 'rayo'; txt = `${e(x.texto || x.tipo)}`;
      }
      return `<div class="lt-item"><div class="lt-ico ${cl}">${I(ic)}</div><div class="lt-cuerpo"><div class="lt-cab"><span>${txt}</span><span class="f">${C.fFechaHora(f)}</span></div></div></div>`;
    }).join('');
    lt.querySelectorAll('[data-fijar]').forEach(b => b.onclick = () => { const n = C.col('nota').find(x => x.id === b.dataset.fijar); C.guardarReg(n.id, 'nota', n.lead, { fijada: !n.fijada }); });
    lt.querySelectorAll('[data-brn]').forEach(b => b.onclick = async () => { if (await C.confirmar('Delete note', 'Delete this note?', 'Delete', true)) C.borrarReg(b.dataset.brn, 'Note deleted'); });
    lt.querySelectorAll('[data-edn]').forEach(b => b.onclick = () => {
      const n = C.col('nota').find(x => x.id === b.dataset.edn);
      C.dialogo('Edit note', `<div class="campo"><textarea name="texto" required style="min-height:140px">${e(n.texto)}</textarea></div>`, { alGuardar: d => C.guardarReg(n.id, 'nota', n.lead, { texto: d.texto }, 'Note updated') });
    });
  }
  function editarContacto(l) {
    const campos = C.col('campo'), p = l.proyecto || {};
    C.dialogo('Edit customer details', `
      <div class="fila"><div class="campo"><label>Name *</label><input name="nombre" required value="${e(l.nombre)}"></div><div class="campo"><label>Phone *</label><input name="telefono" required value="${e(l.telefono)}"></div></div>
      <div class="fila"><div class="campo"><label>Email</label><input name="correo" value="${e(l.correo || '')}"></div><div class="campo"><label>City</label><input name="ciudad" value="${e(l.ciudad || '')}"></div></div>
      <div class="fila"><div class="campo"><label>Service</label><input name="solucion" value="${e(l.solucion || '')}"></div><div class="campo"><label>Property type</label><input name="inmueble" value="${e(l.inmueble || '')}"></div></div>
      <div class="fila"><div class="campo"><label>Insurance claim</label><input name="factura" value="${e(l.factura || '')}"></div><div class="campo"><label>Timeline</label><input name="plazo" value="${e(l.plazo || '')}"></div></div>
      ${campos.length ? `<h3 style="margin:6px 0 10px">Job fields</h3><div class="rejilla g2" style="gap:0 12px">${campos.map(c => `<div class="campo"><label>${e(c.nombre)}</label><input name="p_${e(c.clave)}" ${c.tipo === 'numero' ? 'inputmode="decimal"' : c.tipo === 'fecha' ? 'type="date"' : ''} value="${e(p[c.clave] || '')}"></div>`).join('')}</div>` : ''}`, {
      ancho: true, alGuardar: d => {
        const proyecto = {}; Object.keys(d).filter(k => k.startsWith('p_')).forEach(k => { proyecto[k.slice(2)] = d[k]; delete d[k]; });
        return C.guardarLead(l.id, { ...d, proyecto }, 'Details updated');
      }
    });
  }
  function editarEtiquetas(l) {
    const todas = [...new Set([...C.nombresEtiquetas(), ...l.etiquetas])];
    C.dialogo('Tags', `<div style="display:flex;flex-wrap:wrap;gap:8px 16px">${todas.map(t => `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="t_${e(t)}" ${l.etiquetas.includes(t) ? 'checked' : ''}> ${e(t)}</label>`).join('')}</div>
      <div class="campo" style="margin-top:14px"><label>New tag</label><input name="nueva"></div>`, {
      alGuardar: async d => {
        const et = Object.keys(d).filter(k => k.startsWith('t_')).map(k => k.slice(2));
        if (d.nueva && d.nueva.trim()) { et.push(d.nueva.trim()); if (!C.nombresEtiquetas().includes(d.nueva.trim())) await SPE.api.reg(null, 'etiqueta', null, { nombre: d.nueva.trim() }); }
        return C.guardarLead(l.id, { etiquetas: et }, 'Tags updated');
      }
    });
  }
  C.solicitarResena = async id => {
    const l = C.lead(id), enlace = C.ajuste().enlace_resenas;
    if (!enlace) { C.avisar('First set up the review link in Settings', true); return; }
    const txt = 'Hi ' + l.nombre.split(' ')[0] + ', thank you for trusting Elevatus Construction. Would you leave us a review? ' + enlace;
    const w = C.wa(l.telefono, txt); if (w) window.open(w, '_blank', 'noopener');
    const r = C.deLead('resena', id)[0];
    await SPE.api.reg(r ? r.id : null, 'resena', id, { estado: 'enviada', enviada: new Date().toISOString() });
    await C.evento(id, { tipo: 'resena', texto: 'sent the Google review request' });
    await C.recargar(); C.avisar('Review request logged');
  };

  /* ================= OPORTUNIDADES (PIPELINE) ================= */
  const FO = { vista: 'tablero', resp: '', area: '', sol: '', q: '', estado: 'abierta', etapaMovil: 'nuevo' };
  C.vistas.oportunidades = () => {
    let ops = C.S.leads.filter(l => (FO.estado === 'todas' || l.estado === FO.estado || (FO.estado === 'abierta' && l.etapa === 'cerrado' && l.estado === 'ganada' && C.dias(l.etapa_desde) <= 30)));
    if (FO.resp === '_yo') ops = ops.filter(l => l.responsable === C.yo().id); else if (FO.resp) ops = ops.filter(l => l.responsable === FO.resp);
    if (FO.area) ops = ops.filter(l => l.area === FO.area); if (FO.sol) ops = ops.filter(l => C.solCorta(l.solucion) === FO.sol);
    if (FO.q) { const q = FO.q.toLowerCase(); ops = ops.filter(l => (l.nombre || '').toLowerCase().includes(q) || String(l.telefono).includes(q)); }
    const total = ops.reduce((s, l) => s + (Number(l.valor) || 0), 0), pond = ops.filter(l => l.estado === 'abierta').reduce((s, l) => s + (Number(l.valor) || 0) * (Number(l.probabilidad != null ? l.probabilidad : C.etapaProb(l.etapa)) / 100), 0);
    const sols = [...new Set(C.S.leads.map(l => C.solCorta(l.solucion)))].filter(x => x !== '—').sort();
    const tareasPend = {}; C.col('tarea').filter(t => t.estado !== 'hecha').forEach(t => { (tareasPend[t.lead] = tareasPend[t.lead] || []).push(t); });
    const tarjeta = l => {
      const tp = tareasPend[l.id] || []; const venc = tp.some(t => C.estadoVence(t) === 'vencida');
      return `<div class="tarjeta" draggable="true" data-id="${l.id}"><div class="tn"><span>${e(l.nombre)}</span>${C.chipTemp(l.temperatura)}</div>
        <div class="ts">${e(C.solCorta(l.solucion))}${l.ciudad ? ' · ' + e(l.ciudad) : ''}</div>
        <div class="tp"><span class="valor">${l.valor ? C.dineroCorto(l.valor) : '<span class="mute" style="font-weight:500">No value</span>'}</span>
        <span class="peq ${venc ? 'alerta' : 'mute'}" title="${venc ? 'Has overdue tasks' : 'Days in stage'}">${venc ? I('alerta', 13) + ' ' : ''}${C.dias(l.etapa_desde)} d</span>
        <span class="avatar" style="width:24px;height:24px;font-size:10px" title="${e(C.nomUsuario(l.responsable))}">${l.responsable ? C.iniciales(C.nomUsuario(l.responsable)) : '—'}</span></div>
        ${l.estado === 'ganada' ? '<div style="margin-top:8px">' + C.chipEstado('ganada') + '</div>' : ''}</div>`;
    };
    cont().innerHTML = `
      <div class="cabecera"><div><h1>Opportunities</h1><p class="sub">${ops.length} opportunities · ${C.dineroCorto(total)} total · ${C.dineroCorto(pond)} weighted by probability</p></div>
        <div class="acciones"><div class="listas" style="margin:0"><button data-vo="tablero" class="${FO.vista === 'tablero' ? 'activo' : ''}">${I('pipeline', 14)}Board</button><button data-vo="lista" class="${FO.vista === 'lista' ? 'activo' : ''}">${I('lista', 14)}List</button></div>
        <button class="btn primario" id="b-nueva-op">${I('mas', 16)}New opportunity</button></div></div>
      <div class="panel" style="margin-bottom:14px"><div class="filtros" style="border:0">
        <input id="fo-q" placeholder="Search" value="${e(FO.q)}" style="flex:1;min-width:160px">
        <select data-fo="estado">${C.opciones({ abierta: 'Open', ganada: 'Won', perdida: 'Lost', abandonada: 'Abandoned', todas: 'All' }, FO.estado)}</select>
        <select data-fo="resp"><option value="">Whole team</option><option value="_yo"${FO.resp === '_yo' ? ' selected' : ''}>My opportunities</option>${C.S.usuarios.map(u => `<option value="${u.id}"${FO.resp === u.id ? ' selected' : ''}>${e(u.nombre)}</option>`).join('')}</select>
        <select data-fo="area">${C.opciones(C.AREAS, FO.area, 'All teams')}</select><select data-fo="sol">${C.opciones(sols, FO.sol, 'All services')}</select></div></div>
      ${FO.vista === 'tablero' ? `
        <div class="etapas-movil">${C.ETAPAS.map(k => `<button data-em="${k}" class="${FO.etapaMovil === k ? 'activo' : ''}">${e(C.etapaNom(k))} <span>${ops.filter(l => l.etapa === k).length}</span></button>`).join('')}</div>
        <div class="tablero">${C.ETAPAS.map(k => { const col = ops.filter(l => l.etapa === k).sort((a, b) => (Number(b.valor) || 0) - (Number(a.valor) || 0)); const v = col.reduce((s, l) => s + (Number(l.valor) || 0), 0);
          return `<div class="columna ${FO.etapaMovil === k ? 'visible' : ''}" data-col="${k}" style="--c:var(--e-${k})"><div class="ch"><div class="t">${e(C.etapaNom(k))}<span class="n">${col.length}</span></div><div class="val">${C.dineroCorto(v)} · ${C.etapaProb(k)}%</div></div>
            <div class="cuerpo">${col.map(tarjeta).join('') || '<div class="mute peq" style="text-align:center;padding:20px 8px">No opportunities</div>'}</div></div>`; }).join('')}</div>`
      : `<div class="panel tabla-env"><table class="tabla"><thead><tr><th>Customer</th><th>Stage</th><th class="col-opc der">Value</th><th class="col-opc">Prob.</th><th class="col-opc">Close</th><th class="col-opc">Owner</th><th class="col-opc">Team</th><th class="col-opc">Days in stage</th></tr></thead>
        <tbody>${ops.sort((a, b) => C.ETAPAS.indexOf(b.etapa) - C.ETAPAS.indexOf(a.etapa) || (Number(b.valor) || 0) - (Number(a.valor) || 0)).map(l => `<tr class="clic" data-id="${l.id}"><td><div class="nom">${e(l.nombre)}</div><div class="peq mute">${e(C.solCorta(l.solucion))}</div></td><td>${C.chipEtapa(l.etapa)}</td>
          <td class="col-opc der neg">${l.valor ? C.dinero(l.valor) : '—'}</td><td class="col-opc">${l.probabilidad != null ? l.probabilidad : C.etapaProb(l.etapa)}%</td><td class="col-opc">${l.cierre ? C.fFecha(l.cierre) : '—'}</td>
          <td class="col-opc">${e(C.nomUsuario(l.responsable))}</td><td class="col-opc">${e(l.area || '')}</td><td class="col-opc">${C.dias(l.etapa_desde)}</td></tr>`).join('')}</tbody></table>
        ${!ops.length ? `<div class="vacio">${I('pipeline')}<h3>No opportunities</h3></div>` : ''}</div>`}`;
    const re = () => C.vistas.oportunidades();
    cont().querySelectorAll('[data-vo]').forEach(b => b.onclick = () => { FO.vista = b.dataset.vo; re(); });
    cont().querySelectorAll('[data-fo]').forEach(s => s.onchange = () => { FO[s.dataset.fo] = s.value; re(); });
    let tq; $('#fo-q').oninput = ev => { clearTimeout(tq); tq = setTimeout(() => { FO.q = ev.target.value; re(); const i = $('#fo-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    cont().querySelectorAll('[data-em]').forEach(b => b.onclick = () => { FO.etapaMovil = b.dataset.em; re(); });
    $('#b-nueva-op').onclick = () => C.nuevoContacto();
    cont().querySelectorAll('tr.clic').forEach(tr => tr.onclick = () => C.ir('contacto', tr.dataset.id));
    // arrastrar y soltar
    let arr = null;
    cont().querySelectorAll('.tarjeta').forEach(t => {
      t.onclick = () => C.ir('contacto', t.dataset.id);
      t.ondragstart = ev => { arr = t.dataset.id; t.classList.add('arrastrando'); ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', arr); };
      t.ondragend = () => { t.classList.remove('arrastrando'); cont().querySelectorAll('.columna').forEach(c => c.classList.remove('sobre')); };
    });
    cont().querySelectorAll('.columna').forEach(c => {
      c.ondragover = ev => { ev.preventDefault(); c.classList.add('sobre'); };
      c.ondragleave = ev => { if (!c.contains(ev.relatedTarget)) c.classList.remove('sobre'); };
      c.ondrop = ev => { ev.preventDefault(); c.classList.remove('sobre'); const id = ev.dataTransfer.getData('text/plain') || arr; if (id) C.moverEtapa(id, c.dataset.col); };
    });
  };
})();
