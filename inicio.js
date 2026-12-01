/* Se carga en <head>: las direcciones antiguas de los pastores llevan a recaudacion.ipue.app; tema y menú plegado
   guardados; etiquetas de las tablas en el móvil. */
if(location.search){location.replace('https://recaudacion.ipue.app/'+location.search+location.hash)}
try{const t=localStorage.getItem('rec.tema');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('rec.plegado')==='1')document.documentElement.classList.add('plegado')}catch(e){}
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
