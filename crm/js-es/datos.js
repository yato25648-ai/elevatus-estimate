/* CRM Elevatus · capa de datos (Supabase o modo demostración ?demo=1) */
(function () {
  const API = 'https://dtaoatlzxqepgisuajbq.supabase.co/rest/v1/rpc/';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0YW9hdGx6eHFlcGdpc3VhamJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg3MTkzMjEsImV4cCI6MjEwNDI5NTMyMX0.q_TkJggVORa4LsfhuHDIRdU8bjJ58Nh3VA47-VmQmaQ';
  const DEMO = /[?&]demo=1/.test(location.search);
  const ETAPAS = ['nuevo', 'contactado', 'cita', 'visita', 'cerrado'];
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(16).slice(2) + Date.now());
  const ahora = () => new Date().toISOString();

  async function rpc(fn, body) {
    const r = await fetch(API + fn, {
      method: 'POST',
      headers: { apikey: window.SPE_KEY || KEY, Authorization: 'Bearer ' + (window.SPE_KEY || KEY), 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    const t = await r.text();
    if (!r.ok) {
      let m = t; try { m = JSON.parse(t).message || t; } catch (e) {}
      const err = new Error(m); err.codigo = m; throw err;
    }
    return t ? JSON.parse(t) : null;
  }

  /* ---------------- modo real ---------------- */
  const real = {
    demo: false,
    token: () => localStorage.getItem('ev_crm_token'),
    async ingresar(usuario, pin) {
      const r = await rpc('ev_crm_ingresar', { p_usuario: usuario, p_pin: pin });
      if (!r || r.error || !r.token) throw new Error(r && r.error === 'bloqueado' ? 'bloqueado' : 'credenciales');
      localStorage.setItem('ev_crm_token', r.token); return r;
    },
    async cambiarPin(pin) { await rpc('ev_crm_cambiar_pin', { p_token: this.token(), p_pin: pin }); },
    async salir() { try { await rpc('ev_crm_salir', { p_token: this.token() }); } catch (e) {} localStorage.removeItem('ev_crm_token'); },
    async estado() { return rpc('ev_crm_estado', { p_token: this.token() }); },
    async lead(id, campos) { return rpc('ev_crm_lead', { p_token: this.token(), p_id: id || null, p_campos: campos }); },
    async reg(id, col, lead, datos) { return rpc('ev_crm_reg_guardar', { p_token: this.token(), p_id: id || null, p_col: col, p_lead: lead || null, p_datos: datos }); },
    async borrar(id) { return rpc('ev_crm_reg_borrar', { p_token: this.token(), p_id: id }); },
    async usuario(id, datos) { return rpc('ev_crm_usuario', { p_token: this.token(), p_id: id || null, p_datos: datos }); },
    async importar(filas, etiqueta) { return rpc('ev_crm_importar', { p_token: this.token(), p_filas: filas, p_etiqueta: etiqueta }); },
    async fusionar(a, b) { return rpc('ev_crm_fusionar', { p_token: this.token(), p_principal: a, p_duplicado: b }); }
  };

  /* ---------------- modo demostración (en memoria) ---------------- */
  let D = null;
  const demo = {
    demo: true,
    token: () => 'demo',
    async ingresar() { return { token: 'demo', cambiar_pin: false }; },
    async cambiarPin() {},
    async salir() { location.href = location.pathname + '?demo=1'; },
    async estado() { if (!D) D = generarDemo(); return JSON.parse(JSON.stringify(D)); },
    async lead(id, c) {
      const yo = D.yo.id; let l = D.leads.find(x => x.id === id);
      if (!l) {
        l = { id: id || uid(), creado: ahora(), nombre: c.nombre || 'Sin nombre', telefono: c.telefono || '', fuente: c.fuente || 'Ingreso manual CRM',
          tracking: { canal: 'manual' }, etapa: c.etapa || 'nuevo', estado: 'abierta', area: c.area || D.yo.area, responsable: c.responsable || yo,
          etiquetas: [], proyecto: {}, etapa_desde: ahora() };
        D.leads.unshift(l);
        evento(l.id, { tipo: 'creacion', texto: 'Ingresó por ' + l.fuente });
      }
      const antes = { ...l };
      for (const k of Object.keys(c)) {
        if (k === 'proyecto') l.proyecto = { ...l.proyecto, ...c.proyecto };
        else l[k] = c[k] === '' ? null : c[k];
      }
      if (antes.etapa !== l.etapa) { l.etapa_desde = ahora(); evento(l.id, { tipo: 'etapa', de: antes.etapa, a: l.etapa }); }
      if (antes.estado !== l.estado) evento(l.id, { tipo: 'estado', de: antes.estado, a: l.estado, motivo: l.motivo });
      if (antes.responsable !== l.responsable || antes.area !== l.area)
        evento(l.id, { tipo: 'asignacion', area_de: antes.area, area_a: l.area, resp_de: antes.responsable, resp_a: l.responsable });
      return l.id;
    },
    async reg(id, col, lead, datos) {
      let r = id && D.reg.find(x => x.id === id);
      if (r) { Object.assign(r, datos, { actualizado: ahora() }); return id; }
      r = { id: id || uid(), col, lead, autor: D.yo.id, creado: ahora(), actualizado: ahora(), ...datos };
      D.reg.push(r); return r.id;
    },
    async borrar(id) { D.reg = D.reg.filter(x => x.id !== id); },
    async usuario(id, d) {
      let u = D.usuarios.find(x => x.id === id);
      if (!u) { u = { id: uid(), activo: true, cambiar_pin: true }; D.usuarios.push(u); }
      const { resetear_pin, ...resto } = d; Object.assign(u, resto); if (resetear_pin) u.cambiar_pin = true; return u.id;
    },
    async importar(filas, etiqueta) {
      let imp = 0, dup = 0, inv = 0;
      for (const f of filas) {
        const t = String(f.telefono || '').replace(/\D/g, '').slice(-10);
        if (t.length < 10) { inv++; continue; }
        const ex = D.leads.find(l => String(l.telefono || '').replace(/\D/g, '').slice(-10) === t);
        if (ex) { if (!ex.etiquetas.includes(etiqueta)) ex.etiquetas.push(etiqueta); dup++; continue; }
        const id = uid();
        D.leads.unshift({ id, creado: ahora(), nombre: f.nombre || 'Sin nombre', telefono: '+1' + t, correo: f.correo || null, ciudad: f.ciudad || null,
          solucion: f.solucion || null, factura: f.factura || null, fuente: 'Base del cliente (importación)', tracking: { canal: 'importacion', lote: etiqueta },
          etapa: 'nuevo', estado: 'abierta', area: 'Sales', responsable: null, etiquetas: [etiqueta], proyecto: {}, etapa_desde: ahora(), notas_viejas: f.notas || null });
        evento(id, { tipo: 'creacion', texto: 'Importado de la base del cliente · ' + etiqueta });
        imp++;
      }
      return { importados: imp, duplicados: dup, invalidos: inv };
    },
    async fusionar(a, b) {
      D.reg.forEach(r => { if (r.lead === b) r.lead = a; });
      const p = D.leads.find(l => l.id === a), d = D.leads.find(l => l.id === b);
      p.correo = p.correo || d.correo; p.ciudad = p.ciudad || d.ciudad; p.etiquetas = [...new Set([...p.etiquetas, ...d.etiquetas])];
      D.leads = D.leads.filter(l => l.id !== b);
      evento(a, { tipo: 'fusion', texto: 'Se unió un registro duplicado' });
    }
  };
  function evento(lead, datos, fecha, autor) {
    D.reg.push({ id: uid(), col: 'evento', lead, autor: autor === undefined ? D.yo.id : autor, creado: fecha || ahora(), actualizado: fecha || ahora(), ...datos });
  }

  function generarDemo() {
    let semilla = 7;
    const rnd = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    const de = a => a[Math.floor(rnd() * a.length)];
    const hoy = new Date();
    const hace = (dias, h) => { const d = new Date(hoy); d.setDate(d.getDate() - dias); d.setHours(h == null ? 8 + Math.floor(rnd() * 10) : h, Math.floor(rnd() * 60), 0, 0); return d.toISOString(); };
    const en = (dias, h) => { const d = new Date(hoy); d.setDate(d.getDate() + dias); d.setHours(h, 0, 0, 0); return d.toISOString(); };
    const U = [
      { nombre: 'Management', usuario: 'gerencia', cargo: 'General manager', area: 'Management', rol: 'administrador' },
      { nombre: 'Nicolas Riveros', usuario: 'nicolas', cargo: 'Co-CEO', area: 'Sales', rol: 'administrador' },
      { nombre: 'Felipe Gutierrez', usuario: 'felipe', cargo: 'Co-CEO', area: 'Management', rol: 'administrador' },
      { nombre: 'Erick Sacristan', usuario: 'erick', cargo: 'Field representative', area: 'Sales', rol: 'asesor' },
      { nombre: 'Diego', usuario: 'diego', cargo: 'Field representative', area: 'Sales', rol: 'asesor' },
      { nombre: 'Jason Miller', usuario: 'jason', cargo: 'Estimator', area: 'Estimating', rol: 'coordinador' },
      { nombre: 'Rachel Davis', usuario: 'rachel', cargo: 'Insurance coordinator', area: 'Insurance', rol: 'asesor' },
      { nombre: 'Tom Walker', usuario: 'tom', cargo: 'Production manager', area: 'Production', rol: 'coordinador' }
    ].map(u => ({ id: uid(), activo: true, cambiar_pin: false, ...u }));
    const asesores = U.filter(u => u.area === 'Sales');
    const nombres = ['Michael Johnson', 'Sarah Thompson', 'Grace Baptist Church', 'David Wilson', 'Jennifer Brown', 'Owensboro Family Dental', 'Robert Taylor',
      'Ashley Martinez', 'James Anderson', 'Emily Clark', 'Bluegrass Storage LLC', 'Christopher Lewis', 'Amanda Hall', 'Matthew Young', 'Jessica Allen',
      'Daviess County Apartments', 'Joshua King', 'Megan Wright', 'Lexington Office Plaza', 'Daniel Scott', 'Lauren Green', 'Andrew Baker', 'Kentucky Diner',
      'Stephanie Adams', 'Ryan Nelson', 'Nicole Carter', 'Green River Motel', 'Brandon Mitchell', 'Rebecca Perez', 'Tyler Roberts', 'Hillside Townhomes HOA',
      'Samantha Turner', 'Kevin Phillips', 'Rachel Campbell', 'First Christian Church', 'Justin Parker', 'Heather Evans', 'Bowling Green Pediatrics',
      'Aaron Edwards', 'Kayla Collins', 'Eric Stewart', 'Melissa Morris'];
    const ciudades = ['Owensboro', 'Owensboro', 'Owensboro', 'Bowling Green', 'Bowling Green', 'Lexington', 'Lexington', 'Hawesville', 'Henderson', 'Georgetown',
      'Nicholasville', 'Versailles', 'Richmond', 'Winchester', 'Paris', 'Benton'];
    const sol = ['Roof replacement', 'Storm damage / insurance claim', 'Roof repair', 'Siding', 'Gutters'];
    const fact = ['Yes, claim filed', 'Not yet', 'No insurance claim', 'Not sure'];
    const camp = [['Meta Ads', 'EV | STORM | DEC26', 'storm-video'], ['Meta Ads', 'EV | $1 DOWN | DEC26', 'carousel-v3'], ['Meta Ads', 'EV | WINTER | JAN27', 'freeze'],
      ['Website', '', ''], ['Google', '', ''], ['Referral', '', ''], ['Yard sign', '', '']];
    const leads = [], reg = [];
    const ev = (lead, d, fecha, autor) => reg.push({ id: uid(), col: 'evento', lead, autor: autor || null, creado: fecha, actualizado: fecha, ...d });
    const distrib = ['nuevo', 'nuevo', 'nuevo', 'nuevo', 'nuevo', 'nuevo', 'nuevo', 'nuevo', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado', 'contactado',
      'cita', 'cita', 'cita', 'cita', 'cita', 'cita', 'cita', 'visita', 'visita', 'visita', 'visita', 'visita', 'cerrado', 'cerrado', 'cerrado', 'cerrado', 'cerrado', 'contactado', 'contactado', 'cita', 'nuevo', 'visita', 'contactado', 'cerrado'];
    const calles = ['1420 Frederica St', '3305 Hwy 54', '218 Scenic Ridge Dr', '907 Parrish Ave', '4512 Old Hartford Rd', '66 Lakeshore Dr', '1189 Tates Creek Rd', '2701 Scottsville Rd'];
    nombres.forEach((n, i) => {
      const etapa = distrib[i % distrib.length];
      const dias = Math.floor(rnd() * 40) + (etapa === 'nuevo' ? 0 : 3);
      const creado = hace(etapa === 'nuevo' ? Math.floor(rnd() * 4) : dias);
      const c = de(camp), comercial = /Church|Dental|Storage|Apartments|Plaza|Diner|Motel|HOA|Pediatrics/.test(n);
      const s = c[2] === 'storm-video' ? sol[1] : de(sol);
      const resp = etapa === 'nuevo' && rnd() < .5 ? null : de(asesores).id;
      const area = etapa === 'visita' ? (s === sol[1] ? 'Insurance' : 'Estimating') : etapa === 'cerrado' ? de(['Production', 'Production', 'Sales']) : 'Sales';
      const respFinal = area === 'Sales' ? resp : U.find(u => u.area === area).id;
      const valor = comercial ? 45e3 + Math.round(rnd() * 120) * 1e3 : s === sol[4] ? 1800 + Math.round(rnd() * 20) * 100 : s === sol[2] ? 650 + Math.round(rnd() * 30) * 50 : 9500 + Math.round(rnd() * 30) * 500;
      let estado = 'abierta', motivo = null;
      if (etapa === 'cerrado') estado = 'ganada';
      if ((etapa === 'contactado' || etapa === 'cita') && rnd() < .16) { estado = 'perdida'; motivo = de(['Price', 'Went with another contractor', 'No answer', 'Insurance denied the claim']); }
      const tel = '+1 (' + de(['270', '502', '859']) + ') ' + (200 + Math.floor(rnd() * 799)) + '-' + (1000 + Math.floor(rnd() * 8999));
      const id = uid();
      const desde = new Date(new Date(creado).getTime() + Math.floor(rnd() * Math.max(1, dias - 1)) * 864e5).toISOString();
      const ciudad = de(ciudades);
      const l = { id, creado, nombre: n, telefono: tel, correo: rnd() < .7 ? n.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(0, 2).join('.') + '@gmail.com' : null,
        ciudad, solucion: s, inmueble: comercial ? 'Commercial' : de(['Single Family', 'Single Family', 'Townhouse / Duplex', 'Mobile / Other']), factura: s === sol[1] ? de(fact.slice(0, 2)) : de(fact.slice(2)),
        plazo: de(['ASAP', 'This Month', 'Next Month', 'No Preference']), fuente: c[0], tracking: c[1] ? { utm_source: 'facebook', utm_campaign: c[1], utm_content: c[2] } : { canal: c[0].toLowerCase() },
        temperatura: de(['caliente', 'tibio', 'tibio', 'frio']), etapa, estado, motivo, area, responsable: respFinal, valor: etapa === 'nuevo' ? null : valor,
        probabilidad: { nuevo: 10, contactado: 20, cita: 40, visita: 60, cerrado: 100 }[etapa], cierre: en(Math.floor(rnd() * 50) + 5, 0).slice(0, 10),
        etiquetas: [c[1].includes('STORM') ? 'Storm 2026' : c[1] ? 'Winter campaign' : null, comercial ? 'Commercial' : null, s === sol[1] ? 'Insurance claim' : null].filter(Boolean),
        proyecto: { direccion: de(calles) + ', ' + ciudad + ', KY', techo: de(['Asphalt shingles', 'Architectural shingles', 'Metal', 'Flat / TPO']), squares: String(18 + Math.round(rnd() * 22)), aseguradora: s === sol[1] ? de(['State Farm', 'Allstate', 'Kentucky Farm Bureau', 'Liberty Mutual']) : '' },
        etapa_desde: etapa === 'nuevo' ? creado : desde, primera_respuesta: etapa === 'nuevo' ? null : new Date(new Date(creado).getTime() + (2 + Math.floor(rnd() * 40)) * 6e4).toISOString(),
        notas_viejas: rnd() < .3 ? 'Form: ' + s + ', ' + l_tipo(comercial) + ', wants it ' + de(['ASAP', 'this month']) + '.' : null };
      leads.push(l);
      ev(id, { tipo: 'creacion', texto: 'Came in via ' + c[0] + (c[1] ? ' · campaign ' + c[1] : '') }, creado);
      const orden = ['nuevo', 'contactado', 'cita', 'visita', 'cerrado'];
      let t = new Date(creado).getTime();
      for (let k = 1; k <= orden.indexOf(etapa); k++) { t += (4 + rnd() * 50) * 36e5; ev(id, { tipo: 'etapa', de: orden[k - 1], a: orden[k] }, new Date(Math.min(t, Date.now() - 36e5)).toISOString(), respFinal); }
      if (etapa !== 'nuevo') {
        const f1 = new Date(new Date(creado).getTime() + 3e5).toISOString();
        reg.push({ id: uid(), col: 'mensaje', lead: id, creado: f1, actualizado: f1, canal: 'whatsapp', direccion: 'saliente', autor_tipo: 'asesor', texto: 'Hi ' + n.split(' ')[0] + ', this is Elevatus Construction. Thanks for requesting a free roof inspection. What day works best for you?' });
        const f2 = new Date(new Date(creado).getTime() + 9e5).toISOString();
        reg.push({ id: uid(), col: 'mensaje', lead: id, creado: f2, actualizado: f2, canal: 'whatsapp', direccion: 'entrante', autor_tipo: 'cliente', texto: de(['Hi, Thursday morning works', 'We had hail damage last week', 'Can you come Saturday?', 'How much for a full replacement?']) });
      }
      if (estado === 'perdida') ev(id, { tipo: 'estado', de: 'abierta', a: 'perdida', motivo }, hace(Math.floor(rnd() * 3)), respFinal);
      if (rnd() < .55 && etapa !== 'nuevo') {
        const f = hace(Math.floor(rnd() * 6));
        reg.push({ id: uid(), col: 'nota', lead: id, autor: respFinal || asesores[0].id, creado: f, actualizado: f, fijada: rnd() < .2,
          texto: de(['Hail damage on the north slope, several missing shingles. Photos taken for the adjuster.', 'Prefers a call after 5 PM.',
            'Already has another estimate, show GAF warranty and our reviews.', 'Sent the inspection report by text, will review it with spouse.', 'Adjuster meeting requested for Saturday morning.']) });
      }
      if (estado === 'abierta' && etapa !== 'cerrado' && rnd() < .7) {
        const v = Math.floor(rnd() * 7) - 2;
        reg.push({ id: uid(), col: 'tarea', lead: id, autor: respFinal, creado: hace(2), actualizado: hace(1), titulo: de(['Call to confirm the inspection', 'Send estimate', 'Follow up by text', 'Schedule adjuster meeting', 'Upload inspection photos']),
          tipo: de(['llamar', 'cotizacion', 'whatsapp', 'visita']), vence: en(v, 9 + Math.floor(rnd() * 8)), prioridad: de(['alta', 'media', 'media', 'baja']), estado: 'pendiente', responsable: respFinal || asesores[1].id });
      }
      if (etapa === 'cita' || etapa === 'visita' || (etapa === 'cerrado' && rnd() < .7)) {
        const futura = etapa === 'cita';
        const f = futura ? en(Math.floor(rnd() * 12) - 1, 8 + Math.floor(rnd() * 9)) : hace(3 + Math.floor(rnd() * 10), 9 + Math.floor(rnd() * 6));
        reg.push({ id: uid(), col: 'cita', lead: id, autor: respFinal, creado: hace(5), actualizado: hace(2), tipo: etapa === 'cita' && rnd() < .3 ? 'llamada' : 'visita', fecha: f, duracion: 60,
          direccion: l.proyecto.direccion, responsable: de(asesores).id, estado: futura ? (new Date(f) < hoy ? 'no_asistio' : de(['programada', 'confirmada'])) : de(['asistio', 'asistio', 'asistio', 'no_asistio']) });
      }
      if (etapa === 'cerrado') reg.push({ id: uid(), col: 'resena', lead: id, autor: null, creado: hace(1), actualizado: hace(1), estado: de(['pendiente', 'enviada', 'recibida']) });
    });
    function l_tipo(c) { return c ? 'commercial building' : 'single family home'; }
    leads.filter(l => l.area === 'Insurance' || l.area === 'Estimating').slice(0, 3).forEach(l => {
      ev(l.id, { tipo: 'traspaso', area_de: 'Sales', area_a: l.area, resp_a: l.responsable, texto: 'Inspection done, hail damage confirmed. Needs estimate and adjuster meeting.' }, l.etapa_desde, asesores[1].id);
    });
    leads.slice(5, 14).forEach(l => ev(l.id, { tipo: 'llamada', resultado: de(['Answered', 'No answer', 'Call back']), texto: 'Follow-up call.' }, hace(Math.floor(rnd() * 5)), l.responsable || asesores[0].id));
    const yo = U[1];
    const base = [
      ...['Price', 'Went with another contractor', 'No answer', 'Insurance denied the claim', 'No budget right now', 'Just shopping around', 'Outside service area'].map(n => ({ col: 'motivo', nombre: n })),
      ...['Storm 2026', 'Winter campaign', 'Reactivation', 'Commercial', 'Insurance claim', 'Referral', 'Yard sign'].map(n => ({ col: 'etiqueta', nombre: n })),
      { col: 'ajuste', empresa: 'Elevatus Construction', enlace_resenas: '', correo_estado: 'pendiente', manychat_estado: 'pendiente' },
      { col: 'inversion', desde: hace(30).slice(0, 10), hasta: hace(13).slice(0, 10), campana: 'EV | STORM | DEC26', valor: 6400 },
      { col: 'inversion', desde: hace(12).slice(0, 10), hasta: hace(0).slice(0, 10), campana: 'EV | $1 DOWN | DEC26', valor: 4100 },
      { col: 'campo', nombre: 'Property address', clave: 'direccion', tipo: 'texto' },
      { col: 'campo', nombre: 'Roof type', clave: 'techo', tipo: 'texto' },
      { col: 'campo', nombre: 'Roof size (squares)', clave: 'squares', tipo: 'numero' },
      { col: 'campo', nombre: 'Insurance company', clave: 'aseguradora', tipo: 'texto' },
      ...[['primer_contacto', 'First contact by text', 'New lead from the form or ad', 'whatsapp', 1, true, false],
        ['sin_respuesta_1', 'Reminder 1, no reply', "The customer didn't reply to the first message", 'whatsapp', 10, true, false],
        ['sin_respuesta_2', 'Reminder 2, no reply', 'Still no reply', 'whatsapp', 1080, true, false],
        ['cita_24h', 'Appointment confirmation 24 h before', 'Inspection scheduled', 'whatsapp', -1440, true, false],
        ['cita_2h', 'Appointment reminder 2 h before', 'Inspection scheduled', 'whatsapp', -120, true, false],
        ['no_asistio', 'Reschedule after a no-show', 'Appointment marked as no-show', 'whatsapp', 60, true, false],
        ['tarea_vencida', 'Overdue task alert', 'Task passes its due date undone', 'interno', 0, true, true],
        ['resena', 'Google review request', 'Opportunity moves to Job Won', 'whatsapp', 4320, true, false],
        ['correo_bienvenida', 'Welcome email', 'New lead with email', 'correo', 5, false, false]]
        .map(a => ({ col: 'automatizacion', clave: a[0], nombre: a[1], disparador: a[2], canal: a[3], minutos: a[4], activa: a[5], conectada: a[6], texto: 'Message set up for ' + a[1].toLowerCase() + '.' }))
    ].map(x => ({ id: uid(), lead: null, autor: null, creado: hace(40), actualizado: hace(40), ...x }));
    reg.push(...base);
    reg.push({ id: uid(), col: 'notificacion', lead: leads[3].id, autor: asesores[1].id, creado: hace(0, 9), actualizado: hace(0, 9), usuario: yo.id, texto: 'Erick Sacristan mentioned you in a note', leida: false });
    leads.sort((a, b) => b.creado.localeCompare(a.creado));
    return { yo: { id: yo.id, nombre: yo.nombre, usuario: yo.usuario, cargo: yo.cargo, area: yo.area, rol: yo.rol }, usuarios: U, leads, reg };
  }

  window.SPE = { api: DEMO ? demo : real, DEMO, ETAPAS, uid };
})();
