(function () {
  'use strict';
  var d = document, w = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  d.documentElement.classList.remove('sinjs');
  var quieto = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAC = w.SAC || {};

  /* ---------- Aviso breve ---------- */
  var aviso = $('#aviso'), tAviso;
  function avisar(t) {
    aviso.textContent = t; aviso.classList.add('ver');
    clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 2200);
  }

  /* ---------- Dashboard de demostración: solo en memoria, no envía nada ---------- */
  var ORIGENES = { t: 'Toque de la tarjeta', q: 'Código QR', c: 'Enlace compartido', w: 'WhatsApp' };
  var o = '';
  try { o = (new URLSearchParams(w.location.search).get('o') || '').toLowerCase(); } catch (e) {}
  var origen = ORIGENES[o] || 'Enlace directo';
  var t0 = Date.now(), nAcc = 0, vistas = {}, nVistas = 0;
  var secciones = $$('[data-sec]'), totalSec = secciones.length;
  var feed = $('#feed'), kAcc = $('#k-acc'), kT = $('#k-tiempo'), kSec = $('#k-sec'), kBarra = $('#k-barra');
  $('#k-origen').textContent = origen;
  function reloj() {
    var s = Math.floor((Date.now() - t0) / 1000);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function anotar(texto, icono, esAccion) {
    if (esAccion) { nAcc++; kAcc.textContent = nAcc; }
    var li = d.createElement('li');
    li.innerHTML = '<svg class="ic"><use href="#i-' + (icono || 'eye') + '"/></svg><span></span><time></time>';
    li.children[1].textContent = texto; li.children[2].textContent = reloj();
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 4) feed.removeChild(feed.lastChild);
  }
  function pintaSec() {
    kSec.textContent = nVistas + ' de ' + totalSec;
    kBarra.style.width = Math.round(nVistas / totalSec * 100) + '%';
  }
  pintaSec();
  anotar('Abre la tarjeta: ' + origen, o === 't' ? 'nfc' : (o === 'q' ? 'qr-code' : 'link'), false);
  setInterval(function () { kT.textContent = reloj(); }, 1000);

  if ('IntersectionObserver' in w) {
    var obsSec = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var n = e.target.getAttribute('data-sec');
        if (e.isIntersecting && !vistas[n]) {
          vistas[n] = 1; nVistas++; pintaSec();
          if (n !== 'Presentación') anotar('Ve la sección «' + n + '»', 'eye', false);
        }
      });
    }, { threshold: 0.25 });
    secciones.forEach(function (s) { obsSec.observe(s); });
  }
  d.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-ev]') : null;
    if (!el || el.tagName === 'DETAILS') return;
    anotar(el.getAttribute('data-ev'), el.getAttribute('data-ic') || 'mouse-pointer-click', true);
  });
  $$('details[data-ev]').forEach(function (dt) {
    dt.addEventListener('toggle', function () {
      if (dt.open && Date.now() - t0 > 900) anotar(dt.getAttribute('data-ev'), 'mouse-pointer-click', true);
    });
  });

  /* ---------- Barras fijas ---------- */
  var barra = $('#barra'), abajo = $('#abajo'), acc = $('#acc');
  function fijas(ver) {
    [barra, abajo].forEach(function (b) {
      b.classList.toggle('ver', ver); b.setAttribute('aria-hidden', ver ? 'false' : 'true');
      $$('a,button', b).forEach(function (x) { x.tabIndex = ver ? 0 : -1; });
    });
  }
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) {
      var e = es[0]; fijas(!e.isIntersecting && e.boundingClientRect.top < 0);
    }, { threshold: 0 }).observe(acc);
  }

  /* ---------- Aparición al desplazar y conteo de cifras ---------- */
  var revs = $$('.rev');
  if ('IntersectionObserver' in w && !quieto) {
    var obsRev = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); obsRev.unobserve(e.target);
        var b = e.target.querySelector('b[data-n]'); if (b) contar(b);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revs.forEach(function (r) { obsRev.observe(r); });
  } else { revs.forEach(function (r) { r.classList.add('in'); }); }
  function contar(b) {
    var fin = +b.getAttribute('data-n'), pre = b.getAttribute('data-pre') || '', suf = b.getAttribute('data-suf') || '', i0 = null;
    function paso(t) {
      if (i0 === null) i0 = t;
      /* k siempre entre 0 y 1: el valor nunca sale del rango, aunque el reloj del navegador se atrase */
      var k = Math.max(0, Math.min(1, (t - i0) / 1100)), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      b.textContent = pre + v + suf;
      if (k < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  /* ---------- Tarjeta física en 3D ---------- */
  var t3d = $('#t3d'), t3dBt = $('#t3d-bt');
  if (t3d) {
    var girar = function () {
      var v = t3d.classList.toggle('vuelta'); t3d.setAttribute('aria-pressed', v ? 'true' : 'false');
      if (t3dBt) t3dBt.querySelector('span').textContent = v ? 'Ver el frente' : 'Ver el reverso';
    };
    t3d.addEventListener('click', girar);
    t3d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t3d.click(); } });
    if (t3dBt) t3dBt.addEventListener('click', function () { t3d.click(); });
    if (!quieto) {
      t3d.addEventListener('pointermove', function (e) {
        var r = t3d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t3d.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg'); t3d.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg');
        $('.giro', t3d).style.transitionDuration = '.12s';
      });
      t3d.addEventListener('pointerleave', function () {
        $('.giro', t3d).style.transitionDuration = '';
        t3d.style.setProperty('--ry', '0deg'); t3d.style.setProperty('--rx', '0deg');
      });
    }
  }

  /* ---------- Compartir ---------- */
  var velo = $('#velo'), hoja = $('#hoja'), antes = null;
  function enlace() {
    if (/^https?:/.test(w.location.protocol)) return w.location.origin + w.location.pathname;
    return SAC.url || '';
  }
  function abrir() {
    antes = d.activeElement; $('#hoja-url').textContent = enlace().replace(/^https?:\/\//, '');
    velo.classList.add('ver'); hoja.classList.add('ver'); hoja.setAttribute('aria-hidden', 'false'); $('#hoja-x').focus();
  }
  function cerrar() {
    velo.classList.remove('ver'); hoja.classList.remove('ver'); hoja.setAttribute('aria-hidden', 'true');
    if (antes && antes.focus) antes.focus();
  }
  $$('[data-compartir]').forEach(function (b) { b.addEventListener('click', abrir); });
  velo.addEventListener('click', cerrar); $('#hoja-x').addEventListener('click', cerrar);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hoja.classList.contains('ver')) cerrar(); });
  function copiar() {
    var u = enlace();
    var listo = function () { avisar('Enlace copiado'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(listo, respaldo); else respaldo();
    function respaldo() {
      var t = d.createElement('textarea'); t.value = u; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      d.body.appendChild(t); t.select(); try { d.execCommand('copy'); listo(); } catch (e) { avisar(u); } d.body.removeChild(t);
    }
  }
  $('#hoja-copia').addEventListener('click', copiar);
  $('#hoja-comp').addEventListener('click', function () {
    var datos = { title: SAC.titulo || d.title, text: SAC.texto || '', url: enlace() };
    if (navigator.share) navigator.share(datos).catch(function () {}); else copiar();
  });
  $$('a[download]').forEach(function (a) { a.addEventListener('click', function () { avisar('Contacto listo para guardar'); }); });
})();
