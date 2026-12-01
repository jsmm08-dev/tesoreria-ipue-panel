# Panel de Recaudación · tesoreria.ipue.app

Panel de Recaudación General y Tesorería del **Formulario Digital Envíos** de la IPUE. Las congregaciones declaran en [recaudacion.ipue.app](https://recaudacion.ipue.app); aquí se revisa, se concilia, se notifican incidencias, se escriben mensajes, se exporta al libro diario y se generan las credenciales de acceso.

- **Entrada:** con la cuenta de Google de la IPUE (Google Identity Services). Solo entran los correos que el servicio tiene en su lista (`PANEL_USUARIOS`).
- **Datos:** todo pasa por el servicio «Tesorería IPUE» (Apps Script, `Panel.gs`), que comprueba la sesión y qué columnas se pueden cambiar. Este repositorio es público y no contiene datos ni claves: los datos del libro diario están en Drive y la hoja solo la lee el servicio.
- **Archivos:** `index.html` (estructura y estilos), `panel.js` (el panel), `servicio.js` (entrada con Google y conexión con el servicio), `inicio.js`, `tema.js` (modo día y noche), `vendor/` (tipografía Source Sans 3, licencia OFL).
- Las direcciones antiguas de los pastores (`tesoreria.ipue.app/?demo` y otras con parámetros) y las páginas que no existen llevan a recaudacion.ipue.app.

El código del servicio y la guía de instalación están en el repositorio privado `tesoreria-ipue-servicio`.
