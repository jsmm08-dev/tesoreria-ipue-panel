/*
 * Panel de Recaudación · «Instalar como app»
 * Chrome y Edge ofrecen su ventana de instalación (evento beforeinstallprompt). Safari y los demás no la tienen:
 * el botón explica entonces cómo hacerlo en ese navegador. Si el panel ya se abre como app, el botón no sale.
 */
(function () {
  'use strict';
  var aviso = null;

  function instalada() {
    return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches)) || navigator.standalone === true;
  }
  function pinta() {
    var b = document.getElementById('instalar');
    if (b) b.hidden = instalada();
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; pinta(); });
  window.addEventListener('appinstalled', function () { aviso = null; pinta(); });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }

  // Pasos para el navegador en el que se está, cuando no hay ventana de instalación.
  function pasos() {
    var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|FxiOS|Firefox/.test(ua);
    if (ios) return ['En el iPhone o el iPad, ábrelo en Safari.', 'Pulsa el botón Compartir (el cuadrado con la flecha hacia arriba).', 'Elige «Añadir a pantalla de inicio» y después «Añadir».'];
    if (safari) return ['En Safari del Mac, abre el menú Archivo de la barra superior.', 'Elige «Añadir al Dock…».', 'Pulsa «Añadir». El panel queda en el Dock y en Aplicaciones.'];
    if (/Edg\//.test(ua)) return ['Abre el menú «…» de Edge, arriba a la derecha.', 'Elige «Aplicaciones» › «Instalar este sitio como una aplicación».', 'Pulsa «Instalar».'];
    if (/Firefox|FxiOS/.test(ua)) return ['Firefox no instala páginas como apps en el ordenador.', 'Abre tesoreria.ipue.app en Chrome, Edge o Safari y vuelve a pulsar «Instalar como app».'];
    if (/Android/.test(ua)) return ['Abre el menú ⋮ de Chrome, arriba a la derecha.', 'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».', 'Confirma con «Instalar».'];
    return ['Pulsa el icono de instalar que aparece a la derecha de la barra de direcciones (una pantalla con una flecha).', 'Si no lo ves: menú ⋮ de Chrome › «Transmitir, guardar y compartir» › «Instalar página como aplicación…».', 'Pulsa «Instalar». Si el panel ya está instalado, Chrome ofrece abrirlo.'];
  }
  function guia() {
    var v = document.createElement('div');
    v.className = 'velo';
    v.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="instt" style="max-width:480px">' +
      '<div class="modal-cab"><div><h2 id="instt">Instalar como app</h2><p class="nota" style="margin:2px 0 0">El panel se abre en su propia ventana, con su icono, como un programa más.</p></div>' +
      '<button class="btn sm" data-cerrar>Cerrar</button></div><ol id="instp" style="margin:8px 0 4px;padding-left:22px;display:grid;gap:8px"></ol>' +
      '<p class="nota" style="margin:10px 0 0">Dentro de la app se entra igual, con la cuenta de Google de la IPUE.</p></div>';
    var ol = v.querySelector('#instp');
    pasos().forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    function cerrar() { v.remove(); document.removeEventListener('keydown', tecla); }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    v.addEventListener('click', function (e) { if (e.target === v || e.target.hasAttribute('data-cerrar')) cerrar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(v);
    v.querySelector('[data-cerrar]').focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('instalar');
    if (!b) return;
    pinta();
    b.addEventListener('click', function () {
      if (!aviso) return guia();
      var e = aviso;
      aviso = null;                      // Chrome solo deja usar cada aviso una vez.
      e.prompt();
      e.userChoice.then(function (r) { if (r && r.outcome === 'accepted') { aviso = null; pinta(); } }).catch(function () { });
    });
  });
})();
