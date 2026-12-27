(function () {
  'use strict';
  var d = document, w = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  d.documentElement.classList.remove('sinjs');
  var quieto = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var URL_TARJETA = (w.SAC && w.SAC.url) || '';

  /* ---------- Aviso breve ---------- */
  var aviso = $('#aviso'), tAviso;
  function avisar(t) {
    aviso.textContent = t; aviso.classList.add('ver');
    clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 2200);
  }

  /* ---------- Seguimiento de demostración: solo en memoria, no envía nada ---------- */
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
  anotar('Abre la tarjeta · ' + origen, o === 't' ? 'nfc' : (o === 'q' ? 'qr-code' : 'link'), false);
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

  /* ---------- Unidades de negocio ---------- */
  var tabs = $('.tabs'), bts = $$('[role=tab]', tabs);
  function unidad(u, mover) {
    if (u !== 'consultoria' && u !== 'martech') return;
    tabs.setAttribute('data-u', u);
    bts.forEach(function (b) {
      var si = b.getAttribute('data-u') === u;
      b.setAttribute('aria-selected', si ? 'true' : 'false'); b.tabIndex = si ? 0 : -1;
      var p = d.getElementById(b.getAttribute('aria-controls')); p.hidden = !si;
    });
    if (mover) {
      try { history.replaceState(null, '', '#' + u); } catch (e) {}
      var y = tabs.getBoundingClientRect().top;
      if (y < 60 || y > w.innerHeight * 0.6) w.scrollTo({ top: w.pageYOffset + y - 84, behavior: quieto ? 'auto' : 'smooth' });
    }
  }
  bts.forEach(function (b, i) {
    b.addEventListener('click', function () {
      unidad(b.getAttribute('data-u'), true);
      anotar('Abre la unidad «' + b.querySelector('b').textContent + '»', 'mouse-pointer-click', true);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = bts[(i + 1) % 2]; n.focus(); n.click(); e.preventDefault(); }
    });
  });
  function porHash() {
    var h = (w.location.hash || '').replace('#', '');
    if (h === 'martech' || h === 'consultoria') { unidad(h, false); setTimeout(function () { $('#unidades').scrollIntoView(); }, 60); }
  }
  w.addEventListener('hashchange', porHash); porHash();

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

  /* ---------- Aparición al desplazar ---------- */
  var revs = $$('.rev');
  if ('IntersectionObserver' in w && !quieto) {
    var obsRev = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); obsRev.unobserve(e.target);
        var b = e.target.querySelector('b[data-n]'); if (b) contar(b);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (r) { obsRev.observe(r); });
  } else { revs.forEach(function (r) { r.classList.add('in'); }); }
  function contar(b) {
    var fin = +b.getAttribute('data-n'), pre = b.getAttribute('data-pre') || '', suf = b.getAttribute('data-suf') || '', i0 = performance.now();
    (function paso(t) {
      var k = Math.min(1, (t - i0) / 1100), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      b.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(paso);
    })(i0);
  }

  /* ---------- Tarjeta física en 3D ---------- */
  var t3d = $('#t3d');
  if (t3d) {
    var girar = function () { t3d.classList.toggle('vuelta'); t3d.setAttribute('aria-pressed', t3d.classList.contains('vuelta')); };
    t3d.addEventListener('click', girar);
    t3d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t3d.click(); } });
    if (!quieto) {
      t3d.addEventListener('pointermove', function (e) {
        var r = t3d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t3d.style.setProperty('--ry', (x * 22).toFixed(1) + 'deg'); t3d.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg');
        t3d.style.setProperty('--bx', (100 - (x + .5) * 100).toFixed(0) + '%');
        $('.giro', t3d).style.transitionDuration = '.12s';
      });
      t3d.addEventListener('pointerleave', function () {
        $('.giro', t3d).style.transitionDuration = '';
        t3d.style.setProperty('--ry', '0deg'); t3d.style.setProperty('--rx', '0deg'); t3d.style.setProperty('--bx', '120%');
      });
    }
  }

  /* ---------- Compartir ---------- */
  var velo = $('#velo'), hoja = $('#hoja'), antes = null;
  function enlace() {
    if (/^https?:/.test(w.location.protocol)) return w.location.origin + w.location.pathname;
    return URL_TARJETA;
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
    var datos = { title: 'Alba Yaneth Varón Torres, PhD · SAC Colombia', text: 'Tarjeta profesional de Alba Yaneth Varón Torres, Gerente General de SAC Colombia', url: enlace() };
    if (navigator.share) navigator.share(datos).catch(function () {}); else copiar();
  });
  $$('a[download]').forEach(function (a) { a.addEventListener('click', function () { avisar('Contacto listo para guardar'); }); });

  /* ---------- Red de fondo: mapa de coocurrencia ---------- */
  var cv = $('#red');
  if (cv && cv.getContext) {
    var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, nodos = [], activo = true, enVista = true, raf = 0;
    var medir = function () {
      var r = cv.getBoundingClientRect(); dpr = Math.min(w.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(64, Math.max(26, W * H / 5200)));
      nodos = [];
      for (var i = 0; i < n; i++) {
        var eje = i % 9 === 0;
        nodos.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: eje ? 3.4 + Math.random() * 2.4 : 1.1 + Math.random() * 1.5, eje: eje });
      }
    };
    var pintar = function () {
      cx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, q, lim = W < 520 ? 92 : 118, lim2 = lim * lim;
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i]; a.x += a.vx; a.y += a.vy;
        if (a.x < -10) a.x = W + 10; else if (a.x > W + 10) a.x = -10;
        if (a.y < -10) a.y = H + 10; else if (a.y > H + 10) a.y = -10;
      }
      cx.lineWidth = 1;
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i];
        for (j = i + 1; j < nodos.length; j++) {
          b = nodos[j]; dx = a.x - b.x; dy = a.y - b.y; q = dx * dx + dy * dy;
          if (q < lim2) {
            cx.strokeStyle = 'rgba(255,255,255,' + ((1 - q / lim2) * (a.eje || b.eje ? .34 : .16)).toFixed(3) + ')';
            cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
          }
        }
      }
      for (i = 0; i < nodos.length; i++) {
        a = nodos[i];
        if (a.eje) { cx.fillStyle = 'rgba(255,255,255,.14)'; cx.beginPath(); cx.arc(a.x, a.y, a.r * 2.6, 0, 6.2832); cx.fill(); }
        cx.fillStyle = a.eje ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.55)';
        cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.2832); cx.fill();
      }
    };
    var ciclo = function () { if (activo && enVista) { pintar(); raf = requestAnimationFrame(ciclo); } else raf = 0; };
    var arrancar = function () { if (!raf && !quieto) raf = requestAnimationFrame(ciclo); };
    medir(); pintar(); arrancar();
    var tR; w.addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { medir(); pintar(); }, 150); });
    d.addEventListener('visibilitychange', function () { activo = !d.hidden; arrancar(); });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { enVista = es[0].isIntersecting; arrancar(); }).observe(cv);
  }
})();
