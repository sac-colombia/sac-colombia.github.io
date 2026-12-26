(function () {
  'use strict';
  var TT = window.TT, I = TT.I, C = TT.cfg, D = document, H = D.documentElement;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ic = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var miles = function (n) { var s = String(n).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
  var plata = function (n) { return '$' + miles(n); };
  var m2 = function (n) { return miles(n) + ' m²'; };
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var TIPO = { casa: ['Casa', 'casas', 'house'], lote: ['Lote', 'lotes', 'land-plot'], apartamento: ['Apartamento', 'apartamentos', 'building-2'], finca: ['Finca', 'fincas', 'trees'] };
  var ORDEN_T = ['casa', 'lote', 'apartamento', 'finca'];
  var tp = function (r) { return TIPO[r.t] || [r.tn || 'Inmueble', 'inmuebles', 'building-2']; };   // tipo que no es de los cuatro: llega con su nombre en tn
  var RANGOS = [['', 'Cualquier precio'], ['0-300', 'Hasta $300 millones'], ['300-600', '$300 a $600 millones'], ['600-1000', '$600 a $1.000 millones'], ['1000-1500', '$1.000 a $1.500 millones'], ['1500-', 'Más de $1.500 millones']];
  var byId = {};
  I.forEach(function (r) {
    byId[r.id] = r;
    r._k = norm([r.ti, r.z, r.ci, r.id, r.et, tp(r)[0], (r.xi || []).join(' '), (r.xe || []).join(' '), r.d].join(' '));
  });
  var lugar = function (r) { return (r.z && r.z !== r.ci ? r.z + ', ' : '') + r.ci; };
  var enlace = function (r) { return C.web + '/' + r.u + '/' + r.id; };
  var wa = function (t) { return 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(t); };
  var soloVenta = I.every(function (r) { return r.p; });
  var precioTxt = function (r) { return r.p ? plata(r.p) : (r.pa ? plata(r.pa) + ' en arriendo' : 'Precio a consultar'); };
  var precioHtml = function (r) { return r.p ? plata(r.p) + (r.pa ? '<small>o arriendo ' + plata(r.pa) + '</small>' : '') : (r.pa ? plata(r.pa) + '<small>en arriendo</small>' : 'Precio a consultar'); };
  var negocio = function (r) { return r.p ? ' en venta' : (r.pa ? ' en arriendo' : ''); };

  /* ---------- fotos: servicio de imágenes de la página de Tu Tierra ---------- */
  var EDI = { c: [640, 480, 'cover', 66], m: [1280, 1280, 'inside', 78] };
  function clave(r, i) { return 'inmuebles/' + (r.fp || '') + r.f[i]; }
  function foto(r, i, k) {
    var e = EDI[k], rz = { width: e[0], height: e[1], fit: e[2] };
    if (e[2] === 'inside') rz.withoutEnlargement = true;
    return 'https://image.wasi.co/' + btoa(JSON.stringify({ bucket: 'staticw', key: clave(r, i), edits: { trim: { threshold: 12 }, resize: rz, toFormat: 'webp', webp: { quality: e[3] } } }));
  }
  function directa(r, i) { return 'https://images.wasi.co/' + clave(r, i); }
  D.addEventListener('load', function (e) { var t = e.target; if (t.tagName !== 'IMG' || !t.closest('.foto,.tira,.video')) return; t.classList.add('ok'); if (t.closest('#fi-g')) t.parentNode.style.backgroundImage = 'url("' + (t.currentSrc || t.src) + '")'; }, true);
  D.addEventListener('error', function (e) {
    var t = e.target; if (t.tagName !== 'IMG') return;
    if (t.dataset.d && !t.dataset.x) { t.dataset.x = '1'; t.src = t.dataset.d; return; }
    var f = t.closest('.foto'); if (f) { f.classList.add('sin'); t.remove(); }
  }, true);

  /* ---------- tarjetas del catálogo ---------- */
  function cortos(r) {
    var a = [];
    if (r.t === 'lote') { if (r.at) a.push(['land-plot', m2(r.at), 'Área del lote']); }
    else {
      if (r.ac) a.push(['ruler', m2(r.ac), 'Área construida']);
      if (r.at && r.t !== 'apartamento' && r.at !== r.ac) a.push(['land-plot', m2(r.at), 'Área del lote']);
      if (r.al) a.push(['bed-double', r.al, 'Alcobas']);
      if (r.ba) a.push(['bath', r.ba + (r.bm ? '½' : ''), 'Baños']);
      if (r.ga) a.push(['car', r.ga, 'Garajes']);
    }
    return a.map(function (x) { return '<span title="' + x[2] + '">' + ic(x[0]) + '<span class="sr">' + x[2] + ': </span>' + esc(x[1]) + '</span>'; }).join('');
  }
  function tarj(r, lazy) {
    var t = tp(r);
    return '<a class="inm" href="#i=' + r.id + '" data-id="' + r.id + '"><div class="foto"><img ' + (lazy ? 'loading="lazy" ' : '') + 'decoding="async" width="640" height="480" alt="' + esc(t[0] + ' en ' + lugar(r)) + '" src="' + foto(r, 0, 'c') + '" data-d="' + directa(r, 0) + '">' +
      '<div class="et"><span>' + ic(t[2]) + t[0] + '</span>' + (r.et ? '<span class="n">' + esc(r.et) + '</span>' : '') + (r.est && r.est !== 'Usado' ? '<span>' + esc(r.est) + '</span>' : '') + '</div>' +
      '<div class="cnt">' + (r.v ? '<span>' + ic('play') + 'Video</span>' : '') + '<span>' + ic('images') + r.f.length + '</span></div></div>' +
      '<div class="cu"><p class="precio">' + precioHtml(r) + '</p><h3>' + esc(r.ti) + '</h3><p class="zona">' + ic('map-pin') + esc(lugar(r)) + '</p><div class="datos">' + cortos(r) + '</div></div></a>';
  }

  /* ---------- filtros ---------- */
  var S = { t: '', m: '', p: '', o: 'rec', q: '', n: 0 };
  var PASO = window.matchMedia('(min-width:700px)').matches ? 12 : 8;
  S.n = PASO;
  var elL = $('#lista'), elMas = $('#mas'), elRes = $('#res-t'), elT = $('#tipos'), elM = $('#f-m'), elP = $('#f-p'), elQ = $('#f-q'), elO = $('#f-o'), elX = $('#f-x'), elDW = $('#dest-w');
  function pasa(r, sinTipo) {
    if (!sinTipo && S.t && (S.t === 'otro' ? !!TIPO[r.t] : r.t !== S.t)) return false;
    if (S.m && r.ci !== S.m && r.z !== S.m) return false;
    if (S.p) { var a = S.p.split('-'), lo = +a[0] * 1e6, hi = a[1] ? +a[1] * 1e6 : Infinity; if (!r.p || r.p > hi || (lo && r.p <= lo)) return false; }
    if (S.q) { var w = norm(S.q).split(/\s+/); for (var i = 0; i < w.length; i++) if (w[i] && r._k.indexOf(w[i]) < 0) return false; }
    return true;
  }
  function ordena(a) {
    var o = S.o;
    return a.slice().sort(function (x, y) {
      var px = x.p || x.pa || 0, py = y.p || y.pa || 0;
      if (o === 'pmin') return px - py || x.o - y.o;
      if (o === 'pmax') return py - px || x.o - y.o;
      if (o === 'area') return (Math.max(y.at || 0, y.ac || 0) - Math.max(x.at || 0, x.ac || 0)) || x.o - y.o;
      return x.o - y.o;
    });
  }
  function activos() { return !!(S.t || S.m || S.p || S.q); }
  function chips() {
    var base = I.filter(function (r) { return pasa(r, true); });
    var h = '<button type="button" class="chip" data-t="" aria-pressed="' + (!S.t) + '">Todos <small>' + base.length + '</small></button>';
    ORDEN_T.forEach(function (t) {
      var n = base.filter(function (r) { return r.t === t; }).length;
      h += '<button type="button" class="chip" data-t="' + t + '" aria-pressed="' + (S.t === t) + '"' + (n ? '' : ' disabled style="opacity:.45"') + '>' + ic(TIPO[t][2]) + TIPO[t][0] + 's <small>' + n + '</small></button>';
    });
    var no = base.filter(function (r) { return !TIPO[r.t]; }).length;
    if (no) h += '<button type="button" class="chip" data-t="otro" aria-pressed="' + (S.t === 'otro') + '">' + ic('building-2') + 'Otros <small>' + no + '</small></button>';
    elT.innerHTML = h;
  }
  function resumen(n) {
    var que = S.t && TIPO[S.t] ? (n === 1 ? TIPO[S.t][0].toLowerCase() : TIPO[S.t][1]) : (n === 1 ? 'inmueble' : 'inmuebles');
    var t = '<b>' + n + ' ' + que + '</b>' + (S.m ? ' en ' + esc(S.m) : (soloVenta ? ' en venta' : ''));
    if (S.p) t += ' · ' + RANGOS.filter(function (x) { return x[0] === S.p; })[0][1].toLowerCase();
    if (S.q) t += ' · «' + esc(S.q) + '»';
    if (activos()) t += ' <button type="button" data-limpia>Quitar filtros</button>';
    elRes.innerHTML = t;
  }
  function pinta(agrega) {
    var L = ordena(I.filter(function (r) { return pasa(r); }));
    var desde = agrega ? elL.children.length : 0, n = Math.min(S.n, L.length);
    if (!L.length) {
      elL.innerHTML = '<div class="vacio" style="grid-column:1/-1"><b>No hay inmuebles con esos filtros</b>Prueba con otro tipo, municipio o precio, o cuéntale a Yadira qué estás buscando.<a class="btn wa chico" target="_blank" rel="noopener" href="' + wa('Hola, Yadira. Busco un inmueble y no lo encontré en tu tarjeta. Te cuento qué necesito: ') + '"><svg class="lg"><use href="#l-whatsapp"/></svg>Decirle qué busco</a><button type="button" class="btn linea chico" data-limpia>Quitar filtros</button></div>';
    } else {
      var h = L.slice(desde, n).map(function (r, i) { return tarj(r, desde + i > 2); }).join('');
      if (agrega) elL.insertAdjacentHTML('beforeend', h); else elL.innerHTML = h;
    }
    var resto = L.length - n;
    elMas.hidden = resto <= 0;
    elMas.textContent = 'Ver más inmuebles (' + resto + ' más)';
    resumen(L.length); chips();
    elM.parentNode.classList.toggle('on', !!S.m); elP.parentNode.classList.toggle('on', !!S.p);
    elX.hidden = !S.q;
    elDW.hidden = !hayDest || activos() || S.o !== 'rec';
  }
  function cambia() { S.n = PASO; pinta(); }
  function limpia() { S.t = S.m = S.p = S.q = ''; elM.value = elP.value = elQ.value = ''; cambia(); }

  // opciones de municipio y precio
  (function () {
    var c = {}, ord = [];
    I.forEach(function (r) { if (ord.indexOf(r.ci) < 0) ord.push(r.ci); });   // cada municipio una sola vez
    ord.forEach(function (m) { c[m] = I.filter(function (r) { return r.ci === m || r.z === m; }).length; });
    ord.sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b, 'es'); });
    elM.innerHTML = '<option value="">Todos los municipios</option>' + ord.map(function (m) { return '<option value="' + esc(m) + '">' + esc(m) + ' (' + c[m] + ')</option>'; }).join('');
    elP.innerHTML = RANGOS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('');
  })();
  elT.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b || b.disabled) return; S.t = b.dataset.t; cambia(); });
  elM.addEventListener('change', function () { S.m = elM.value; cambia(); });
  elP.addEventListener('change', function () { S.p = elP.value; cambia(); });
  elO.addEventListener('change', function () { S.o = elO.value; cambia(); });
  var tq; elQ.addEventListener('input', function () { clearTimeout(tq); tq = setTimeout(function () { S.q = elQ.value.trim(); cambia(); }, 160); });
  elX.addEventListener('click', function () { elQ.value = ''; S.q = ''; cambia(); elQ.focus(); });
  elMas.addEventListener('click', function () { S.n += PASO; pinta(true); });
  D.addEventListener('click', function (e) { if (e.target.closest('[data-limpia]')) limpia(); });

  // destacados y videos
  var hayDest = I.some(function (r) { return r.dz != null; });
  $('#dest').innerHTML = I.filter(function (r) { return r.dz != null; }).sort(function (a, b) { return a.dz - b.dz; }).map(function (r) { return tarj(r, true); }).join('');
  $('#vids').innerHTML = I.filter(function (r) { return r.v; }).slice(0, 14).map(function (r) {
    return '<a class="vid" href="#i=' + r.id + '" data-id="' + r.id + '" data-video="1"><div class="foto"><img loading="lazy" decoding="async" width="480" height="360" alt="" src="https://i.ytimg.com/vi/' + r.v + '/hqdefault.jpg"><span class="pl">' + ic('play') + '</span></div><p>' + esc(r.ti) + '</p></a>';
  }).join('');
  pinta();
  (function () {
    var N = I.length, nv = I.filter(function (r) { return r.v; }).length, pon = function (s, t) { var e = $(s); if (e) e.textContent = t; };
    pon('#n-puerta', N + (soloVenta ? ' en venta: ' : ' inmuebles: ') + 'casas, lotes, fincas y apartamentos');
    pon('#n-intro', 'Los ' + N + ' inmuebles que Tu Tierra tiene publicados, con fotos, ficha y ubicación.');
    if (!soloVenta) pon('#n-kicker', 'Inmuebles en venta y arriendo');
    if (nv) pon('#n-videos', nv === 1 ? 'Un inmueble tiene video. Tócalo para ver su ficha completa.' : nv + ' inmuebles tienen video. Toca uno para ver su ficha completa.');
    else $('#videos').hidden = true;
    var en = '<a href="' + C.web + '" target="_blank" rel="noopener">' + esc(C.webTxt) + '</a>';
    $('#n-fecha').innerHTML = TT.meta.auto ? 'El catálogo se actualiza solo desde ' + en + '; última revisión: ' + esc(C.fechaTxt) + '.' : 'El catálogo se tomó de ' + en + ' el ' + esc(C.fechaTxt) + '.';
  })();

  /* ---------- tiras de fotos (ficha y visor) ---------- */
  function Tira(el, num, ant, sig) {
    var me = { el: el, i: 0, n: 0 };
    function carga() { for (var k = me.i - 1; k <= me.i + 2; k++) { var d = el.children[k], im = d && d.firstChild; if (im && !im.src && im.dataset.s) im.src = im.dataset.s; } }
    function marca() { if (num) num.textContent = (me.i + 1) + ' / ' + me.n; if (ant) ant.disabled = me.i <= 0; if (sig) sig.disabled = me.i >= me.n - 1; carga(); if (me.alCambiar) me.alCambiar(me.i); }
    var raf; el.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { var k = Math.round(el.scrollLeft / (el.clientWidth || 1)); if (k !== me.i) { me.i = k; marca(); } }); }, { passive: true });
    me.pon = function (r, i) {
      me.n = r.f.length; me.i = i || 0;
      el.innerHTML = r.f.map(function (x, k) { return '<div><img decoding="async" alt="Foto ' + (k + 1) + ' de ' + me.n + '" data-s="' + foto(r, k, 'm') + '" data-d="' + directa(r, k) + '"></div>'; }).join('');
      el.scrollLeft = me.i * el.clientWidth; marca();
    };
    me.ir = function (k, suave) { k = Math.max(0, Math.min(me.n - 1, k)); el.scrollTo({ left: k * el.clientWidth, behavior: suave ? 'smooth' : 'auto' }); if (!suave) { me.i = k; marca(); } };
    if (ant) ant.addEventListener('click', function () { me.ir(me.i - 1, true); });
    if (sig) sig.addEventListener('click', function () { me.ir(me.i + 1, true); });
    return me;
  }
  var fi = $('#ficha'), vi = $('#visor'), F = null;
  var tF = Tira($('#fi-g'), $('#fi-n'), $('#fi-a'), $('#fi-s')), tV = Tira($('#vi-g'), $('#vi-n'), $('#vi-a'), $('#vi-s'));

  /* ---------- ficha ---------- */
  function rej(r) {
    var a = [];
    if (r.ac) a.push(['ruler', m2(r.ac), 'Área construida']);
    if (r.at) a.push(['land-plot', m2(r.at) + (r.at >= 10000 ? ' · ' + String(Math.round(r.at / 1000) / 10).replace('.', ',') + ' ha' : ''), r.t === 'apartamento' ? 'Área del terreno' : 'Área del lote']);
    if (r.ap && r.ap !== r.at && r.ap !== r.ac) a.push(['ruler', m2(r.ap), 'Área privada']);
    if (r.al) a.push(['bed-double', r.al, r.al === 1 ? 'Alcoba' : 'Alcobas']);
    if (r.ba) a.push(['bath', r.ba + (r.bm ? ' y medio' : ''), r.ba === 1 && !r.bm ? 'Baño' : 'Baños']);
    if (r.ga) a.push(['car', r.ga, r.ga === 1 ? 'Garaje' : 'Garajes']);
    if (r.es) a.push(['layers', r.es, 'Estrato']);
    if (r.pi) a.push(['building-2', r.pi, 'Piso']);
    if (r.an) a.push(['calendar', r.an, 'Año de construcción']);
    if (r.adm) a.push(['wallet', plata(r.adm), 'Administración']);
    return a.map(function (x) { return '<div>' + ic(x[0]) + '<b>' + esc(x[1]) + '</b><span>' + x[2] + '</span></div>'; }).join('');
  }
  function lista(a) { return '<div class="cars">' + a.map(function (x) { return '<span>' + ic('check') + esc(x) + '</span>'; }).join('') + '</div>'; }
  var espera = false, pend = null;
  function hist(m, st, url) { try { history[m](st, '', url); return true; } catch (e) { return false; } }
  function estado() { try { return history.state; } catch (e) { return null; } }
  function abre(id, op) {
    var r = byId[id]; if (!r) return false;
    if (espera) { pend = { id: id, op: op }; return true; }
    op = op || {}; F = r;
    var t = tp(r), largo = r.d && (r.d.length > 520 || r.d.split('\n').length > 9);
    $('#fi-in').innerHTML =
      '<div class="pills"><span>' + esc(t[0]) + negocio(r) + '</span>' + (r.est ? '<span>' + esc(r.est) + '</span>' : '') + (r.et ? '<span class="n">' + esc(r.et) + '</span>' : '') + (r.p && r.pa ? '<span class="n">También en arriendo</span>' : '') + '</div>' +
      '<p class="precio">' + (r.p ? plata(r.p) : (r.pa ? plata(r.pa) + '<small>en arriendo</small>' : 'Precio a consultar')) + '</p>' + (r.p && r.pa ? '<p class="zona">Arriendo: ' + plata(r.pa) + '</p>' : '') +
      '<h2 id="fi-t">' + esc(r.ti) + '</h2><p class="zona">' + ic('map-pin') + esc(lugar(r)) + ', Cundinamarca</p>' +
      '<div class="rej">' + rej(r) + '</div>' +
      (r.v ? '<div class="sec" id="fi-v"><h3>Video del inmueble</h3><button type="button" class="video" data-v="' + r.v + '" aria-label="Reproducir video"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/' + r.v + '/hqdefault.jpg"><span class="pl">' + ic('play') + '</span></button>' +
        '<a class="btn linea chico" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + r.v + '"><svg class="lg" style="color:#f00" aria-hidden="true"><use href="#l-youtube"/></svg>Ver este video en YouTube' + ic('arrow-up-right') + '</a></div>' : '') +
      (r.d ?'<div class="sec"><h3>Descripción</h3><div class="desc' + (largo ? ' corta' : '') + '" id="fi-d">' + esc(r.d) + '</div>' + (largo ? '<button type="button" class="lmas" id="fi-dm">Leer la descripción completa ' + ic('chevron-down') + '</button>' : '') + '</div>' : '') +
      (r.xi ? '<div class="sec"><h3>Por dentro</h3>' + lista(r.xi) + '</div>' : '') +
      (r.xe ? '<div class="sec"><h3>Por fuera y alrededores</h3>' + lista(r.xe) + '</div>' : '') +
      '<div class="sec"><h3>Más de este inmueble</h3><div class="links">' +
      (r.g ? '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + r.g[0] + ',' + r.g[1] + '">' + ic('map-pin') + 'Ver la zona en Google Maps' + ic('arrow-up-right') + '</a>' : '') +
      '<a target="_blank" rel="noopener" href="' + enlace(r) + '">' + ic('globe') + 'Ver la ficha en ' + C.webTxt + ic('arrow-up-right') + '</a>' +
      '<a target="_blank" rel="noopener" href="' + C.web + '/get-pdf/' + r.id + '">' + ic('file-down') + 'Descargar la ficha en PDF' + ic('arrow-up-right') + '</a></div></div>' +
      '<p class="cod">Código ' + r.id + ' · Datos de ' + C.webTxt + ' al ' + C.fechaTxt + '.<br>Confirma precio y disponibilidad con Tu Tierra.</p>';
    $('#fi-wa').href = wa('Hola, Yadira. Me interesa este inmueble de Tu Tierra:\n' + r.ti + '\nCódigo ' + r.id + ' · ' + precioTxt(r) + '\n' + enlace(r));
    fi.hidden = false; void fi.offsetWidth; fi.classList.add('on'); H.classList.add('lock');
    tF.pon(r, 0);
    var cu = innerWidth >= 1024 ? $('#fi-in') : $('#fi-cu'); cu.scrollTop = 0;
    if (op.video) setTimeout(function () { var v = $('#fi-v'); if (v) v.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 380);
    if (!op.pop) { var st = estado(); if (st && st.i) hist('replaceState', { i: id, raiz: st.raiz }, '#i=' + id); else hist('pushState', { i: id }, '#i=' + id); }
    setTimeout(function () { var b = innerWidth >= 1024 ? $('#fi-x2') : $('#fi-x'); b.focus({ preventScroll: true }); }, 60);
    return true;
  }
  function cierra(pop) {
    if (!F) return;
    cierraV(true); F = null;
    fi.classList.remove('on'); H.classList.remove('lock');
    setTimeout(function () { if (!F) { fi.hidden = true; $('#fi-g').innerHTML = ''; $('#fi-in').innerHTML = ''; } }, 340);
    if (!pop) { var st = estado(); if (st && st.i && !st.raiz) { espera = true; history.back(); setTimeout(function () { espera = false; }, 600); } else hist('replaceState', null, location.pathname + location.search); }
  }
  function abreV(i) {
    if (!F) return;
    vi.hidden = false; vi.classList.add('on'); tV.pon(F, i);
    hist('pushState', { i: F.id, v: 1 }, '#i=' + F.id);
    $('#vi-x').focus({ preventScroll: true });
  }
  function cierraV(sinHist) {
    if (vi.hidden) return;
    var i = tV.i; vi.classList.remove('on'); vi.hidden = true; $('#vi-g').innerHTML = '';
    if (F) tF.ir(i);
    var st = estado(); if (!sinHist && st && st.v) history.back();
  }
  D.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-id]');
    if (a) { e.preventDefault(); abre(a.dataset.id, { video: !!a.dataset.video }); return; }
    var v = e.target.closest('.video[data-v]');
    if (v) { v.innerHTML = '<iframe title="Video del inmueble" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/' + v.dataset.v + '?autoplay=1&rel=0&playsinline=1"></iframe>'; v.removeAttribute('data-v'); return; }
    if (e.target.id === 'fi-dm' || e.target.closest('#fi-dm')) { $('#fi-d').classList.remove('corta'); $('#fi-dm').remove(); return; }
    if (e.target.closest('#fi-g img')) { abreV(tF.i); return; }
    if (e.target === fi) cierra();
  });
  $('#fi-x').addEventListener('click', function () { cierra(); });
  $('#fi-x2').addEventListener('click', function () { cierra(); });
  $('#vi-x').addEventListener('click', function () { cierraV(); });
  window.addEventListener('popstate', function () {
    var m = /^#i=(\d+)/.exec(location.hash);
    espera = false;
    if (!vi.hidden && m) { cierraV(true); return; }
    if (m && byId[m[1]]) { if (!F || F.id !== m[1]) abre(m[1], { pop: 1 }); }
    else if (F) cierra(true);
    if (pend) { var x = pend; pend = null; abre(x.id, x.op); }
  });
  D.addEventListener('keydown', function (e) {
    if (!F) return;
    var T = vi.hidden ? tF : tV;
    if (e.key === 'Escape') { if (!vi.hidden) cierraV(); else cierra(); }
    else if (e.key === 'ArrowRight') T.ir(T.i + 1, true);
    else if (e.key === 'ArrowLeft') T.ir(T.i - 1, true);
  });
  window.addEventListener('resize', function () { if (F) { tF.ir(tF.i); if (!vi.hidden) tV.ir(tV.i); } });

  /* ---------- compartir ---------- */
  var av = $('#aviso'), tav;
  function aviso(t) { av.textContent = t; av.classList.add('on'); clearTimeout(tav); tav = setTimeout(function () { av.classList.remove('on'); }, 2400); }
  function comparte(titulo, texto, url) {
    if (navigator.share) { navigator.share({ title: titulo, text: texto, url: url }).catch(function () { }); return; }
    var fin = function () { aviso('Enlace copiado'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(fin, function () { aviso(url); });
    else { var ta = D.createElement('textarea'); ta.value = url; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); fin(); } catch (x) { aviso(url); } ta.remove(); }
  }
  var base = function () { return C.url || location.href.split('#')[0]; };
  $('#compartir').addEventListener('click', function () { comparte('Yadira Varón · Tu Tierra Inmobiliaria La Mesa', 'Tarjeta de Yadira Varón, Tu Tierra Inmobiliaria La Mesa: inmuebles en venta y contacto directo.', base()); });
  $('#fi-sh').addEventListener('click', function () { if (F) comparte(F.ti, F.ti + ' · ' + precioTxt(F) + ' · Tu Tierra Inmobiliaria', base() + '#i=' + F.id); });

  /* ---------- publicar inmueble ---------- */
  $('#f-vende').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, d = new FormData(f), g = function (k) { return String(d.get(k) || '').trim(); };
    if (!g('ubi')) { aviso('Escribe dónde queda el inmueble'); f.ubi.focus(); return; }
    var L = ['Hola, Yadira. Quiero ofrecer mi inmueble con Tu Tierra.', '• Inmueble: ' + g('tipo'), '• Quiero: ' + g('neg'), '• Ubicación: ' + g('ubi')];
    if (g('area')) L.push('• Área aproximada: ' + g('area'));
    if (g('val')) L.push('• Valor esperado: ' + g('val'));
    if (g('nom')) L.push('• Mi nombre: ' + g('nom'));
    var u = wa(L.join('\n')), w = window.open(u, '_blank', 'noopener');
    if (!w) location.href = u;
  });

  /* ---------- barra flotante, mapa y aparición ---------- */
  var barra = $('#barra');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { barra.classList.toggle('on', !es[0].isIntersecting && es[0].boundingClientRect.top < 0); }).observe($('#wa-main'));
    var mp = $('#mapa'), pm = function () { if (mp.dataset.ok) return; mp.dataset.ok = 1; mp.innerHTML = '<iframe title="Mapa satelital: Tu Tierra Inmobiliaria en Bali Mall, La Mesa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="' + C.mapa + '"></iframe>'; };
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { pm(); o.disconnect(); } }, { rootMargin: '300px' }).observe(mp);
    mp.addEventListener('click', pm);
    var ob = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('v'); ob.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('main>.bloque').forEach(function (s) { s.classList.add('ap'); ob.observe(s); });
    var enPie = false, enForm = false, fin = function () { barra.classList.toggle('fin', enPie || enForm); };
    new IntersectionObserver(function (es) { enPie = es[0].isIntersecting; fin(); }, { threshold: .35 }).observe($('footer.pie'));
    new IntersectionObserver(function (es) { enForm = es[0].isIntersecting; fin(); }, { threshold: .3 }).observe($('#f-vende'));
  } else { barra.classList.add('on'); }

  /* ---------- enlace directo a un inmueble ---------- */
  // portada: lleva a la ficha del inmueble de la foto, mientras siga publicado
  (function () {
    var b = $('#hero-ver'), r = C.portada && byId[C.portada];
    if (!b || !r) return;
    b.hidden = false; b.href = '#i=' + r.id; b.setAttribute('aria-label', 'Ver ' + r.ti);
    if (r.et) b.firstChild.nodeValue = 'Ver ' + r.et + ' ';
    b.addEventListener('click', function (e) { e.preventDefault(); abre(r.id); });
  })();
  var m0 = /^#i=(\d+)/.exec(location.hash);
  if (m0 && byId[m0[1]]) { hist('replaceState', { i: m0[1], raiz: 1 }, location.hash); abre(m0[1], { pop: 1 }); }
  window.TTcard = { abre: abre, cierra: cierra, S: S };
})();
