/*
 * Panel de Recaudación · conexión con el servicio «Tesorería IPUE» (Apps Script)
 * ------------------------------------------------------------------
 * 1. Entrada con la cuenta de Google de la IPUE (Google Identity Services). El servicio comprueba la
 *    credencial y que el correo esté en su lista (propiedad PANEL_USUARIOS), y devuelve una sesión de 6 horas.
 * 2. PANEL.api(accion, datos): llamadas al servicio con la sesión.
 * 3. window.claude.use(…): la misma interfaz que el panel usaba como artefacto de Claude, ahora sobre el servicio,
 *    para que panel.js no cambie: «mcp» (Google Sheets: leer, cambiar y añadir filas), «downloads» y «user».
 * El repositorio es público: aquí no hay datos ni claves. El ID de cliente de Google no es secreto.
 */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxzflk2Cvnf5MFPvW_IYkxIA2kRkysJNYShor3zZHI_mgYHN-vniMP22xgwEj9A98h8/exec';
  var CLIENTE = '800487685803-e21nfook97trumj7amalp2pvp4i5tr5j.apps.googleusercontent.com';   // Google Cloud › «Tesoreria IPUE» › Google Auth Platform › Clientes. No es secreto.
  var KS = 'panel.sesion';

  var SES = null, listo, alListo, resuelto = false;
  listo = new Promise(function (r) { alListo = r; });
  try { SES = JSON.parse(localStorage.getItem(KS) || 'null'); } catch (e) { SES = null; }
  if (SES && !(SES.token && SES.caduca > Date.now() + 60000)) SES = null;

  function guardar(s) { SES = s; try { s ? localStorage.setItem(KS, JSON.stringify(s)) : localStorage.removeItem(KS); } catch (e) { } }

  function api(accion, datos) {
    var d = Object.assign({}, datos || {});
    if (accion !== 'panel.entrar') d.token = SES && SES.token;
    return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: accion, datos: d }) })
      .catch(function () { var e = new Error('No hay conexión con el servicio. Comprueba internet y vuelve a intentarlo.'); e.code = 'red'; throw e; })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.ok) return j.datos;
        var e = new Error(j.error || 'El servicio no respondió.');
        e.code = j.sesion ? 'needs_reauth' : 'tool_error';
        if (j.sesion && accion !== 'panel.entrar') { guardar(null); mostrarEntrada('Tu sesión ha caducado. Vuelve a entrar y repite lo último que hiciste.'); }
        throw e;
      });
  }

  // ── Entrada con Google ──────────────────────────────────────────
  var $ = function (s) { return document.querySelector(s); };
  function mostrarEntrada(aviso) {
    var e = $('#entrada'); if (!e) return;
    e.hidden = false; document.documentElement.classList.add('sin-sesion');
    $('#eaviso').textContent = aviso || ''; $('#eaviso').hidden = !aviso;
    if (!CLIENTE) { $('#eboton').innerHTML = '<p class="eerr">El panel se está configurando: falta el ID de cliente de Google.</p>'; return; }
    cargarGoogle().then(function (g) {
      g.accounts.id.initialize({ client_id: CLIENTE, callback: credencial, auto_select: true, cancel_on_tap_outside: false, context: 'signin', ux_mode: 'popup', itp_support: true, use_fedcm_for_prompt: true });
      $('#eboton').innerHTML = '';
      g.accounts.id.renderButton($('#eboton'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'es', width: 280 });
      g.accounts.id.prompt();
    }).catch(function () { $('#eboton').innerHTML = '<p class="eerr">No se pudo cargar el acceso de Google. Comprueba la conexión y recarga la página.</p>'; });
  }
  var gisP = null;
  function cargarGoogle() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve(google);
    if (gisP) return gisP;
    gisP = new Promise(function (ok, ko) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { ok(window.google); }; s.onerror = function () { gisP = null; ko(); };
      document.head.appendChild(s);
    });
    return gisP;
  }
  function credencial(r) {
    var b = $('#eboton'), err = $('#eerr'); err.hidden = true;
    b.classList.add('cargando');
    api('panel.entrar', { credencial: r && r.credential }).then(function (s) {
      guardar({ token: s.token, email: s.email, nombre: s.nombre, rol: s.rol, caduca: s.caduca });
      entrado();
    }).catch(function (e) {
      err.textContent = e.message; err.hidden = false;
      try { google.accounts.id.disableAutoSelect(); } catch (x) { }
    }).then(function () { b.classList.remove('cargando'); });
  }
  function entrado() {
    $('#entrada').hidden = true; document.documentElement.classList.remove('sin-sesion');
    pintaUsuario();
    if (!resuelto) { resuelto = true; alListo(SES); }
    else document.dispatchEvent(new CustomEvent('panel:entrada'));   // Ha vuelto a entrar tras caducar la sesión.
  }
  function pintaUsuario() {
    if (!SES) return;
    var n = String(SES.nombre || SES.email), ini = n.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('');
    var c = $('.uchip'); if (!c) return;
    c.querySelector('.av').textContent = ini || 'RG';
    c.querySelector('.ut b').textContent = n;
    c.querySelector('.ut small').textContent = SES.email + (SES.rol === 'propietario' ? ' · propietario' : '');
    c.title = 'Has entrado como ' + SES.email;
  }
  function salir() {
    var t = SES && SES.token;
    guardar(null);
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) { }
    (t ? api('panel.salir', { token: t }).catch(function () { }) : Promise.resolve()).then(function () { location.replace(location.pathname); });
  }

  // ── Datos del libro diario (en Drive, a través del servicio) ─────
  function archivo(nombre) { return api('panel.archivo', { nombre: nombre }).then(function (d) { return JSON.parse(d.contenido); }); }

  // ── Interfaz «claude.use» sobre el servicio ──────────────────────
  // Las lecturas de un mismo momento (al cargar el panel) se juntan en una sola llamada.
  var lote = null;
  function leer(rango) {
    if (!lote) {
      lote = { rangos: [], esperan: [] };
      setTimeout(function () {
        var L = lote; lote = null;
        api('panel.leer', { rangos: L.rangos }).then(function (d) {
          L.esperan.forEach(function (w, i) { w.ok({ payload: { range: L.rangos[i], values: (d.rangos[i] || {}).values || [] } }); });
        }).catch(function (e) { L.esperan.forEach(function (w) { w.ko(e); }); });
      }, 0);
    }
    return new Promise(function (ok, ko) { lote.rangos.push(rango); lote.esperan.push({ ok: ok, ko: ko }); });
  }
  var mcp = Object.freeze({
    callTool: function (server, tool, input) {
      if (server !== 'Google Sheets') return Promise.reject(Object.assign(new Error('No disponible en la web.'), { code: 'server_not_connected' }));
      if (tool === 'get_values') return leer(input.range);
      if (tool === 'update_values') return api('panel.cambiar', { rango: input.range, valores: input.values }).then(function (d) { return { payload: d }; });
      if (tool === 'append_values') return api('panel.anadir', { rango: input.range, valores: input.values }).then(function (d) { return { payload: d }; });
      return Promise.reject(Object.assign(new Error('Herramienta no disponible.'), { code: 'tool_error' }));
    }
  });
  var descargas = Object.freeze({
    save: function (o) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(o.data); a.download = o.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      return Promise.resolve();
    }
  });
  var usuario = Object.freeze({
    isOwner: function () { return Promise.resolve(!!(SES && SES.rol === 'propietario')); },
    id: function () { return Promise.resolve(SES && SES.email); }
  });
  window.claude = Object.freeze({
    use: function (n) { return Promise.resolve(n === 'mcp' ? (SES ? mcp : null) : n === 'downloads' ? descargas : n === 'user' ? (SES ? usuario : null) : null); }
  });
  window.PANEL = Object.freeze({ listo: listo, api: api, archivo: archivo, salir: salir, ses: function () { return SES; } });

  document.addEventListener('DOMContentLoaded', function () {
    var s = $('#salir'); if (s) s.onclick = salir;
    if (SES) entrado(); else mostrarEntrada('');
  });
})();
