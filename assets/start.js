// Den nye infosiden: filmen styres av rulling (bildet zoomer, appen deler seg, PC-en viser modulene)
(function () {
  var films = [].slice.call(document.querySelectorAll('.f-film'));
  if (!films.length) return;
  var mq = matchMedia('(max-width: 759px)'), rmq = matchMedia('(prefers-reduced-motion: reduce)');
  var film, box, els, C, S = 1, offX = 0, offY = 0, vw = 0, vh = 0, top0 = 0, raf = 0;
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var seg = function (y, a, b) { return ease(clamp((y - a) / (b - a))); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function cover(fw, fh, fy, at) {
    var s = Math.max(fw / 720, fh / 1280);
    return { s: s, left: (fw - 720 * s) / 2, top: Math.min(0, Math.max(fh - 1280 * s, fh * at - fy * s)) };
  }
  var sm = function (a, b, x) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  function kb(c, fw, fh, f) { // liten ekstra zoom rundt midten (myk overgang mellom fotoene)
    return { s: c.s * f, left: fw / 2 - (fw / 2 - c.left) * f, top: fh / 2 - (fh / 2 - c.top) * f };
  }
  function homo(src, dst) {
    var A = [], i, j, k;
    for (i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    }
    for (i = 0; i < 8; i++) {
      var p = i; for (j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t;
      for (j = 0; j < 8; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k < 9; k++) A[j][k] -= f * A[i][k]; }
    }
    var h = []; for (i = 0; i < 8; i++) h.push(A[i][8] / A[i][i]);
    return 'matrix3d(' + [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map(function (n) { return n.toFixed(9); }).join(',') + ')';
  }
  function onBox(q, zm, ox, oy) { return q.map(function (p) { return [ox + zm.tx + p[0] * zm.s, oy + zm.ty + p[1] * zm.s]; }); }
  function mix(a, b, t) { return a.map(function (p, i) { return [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]; }); }
  function zoom(c, px, py, tx, ty, s1, z, dx, dy) {
    var s = c.s * Math.pow(s1 / c.s, z);
    var X = lerp(c.left + px * c.s, tx, z), Y = lerp(c.top + py * c.s, ty, z);
    return { s: s, tx: X - px * s + dx, ty: Y - py * s + dy, css: 'transform:translate3d(' + (X - px * s + dx).toFixed(2) + 'px,' + (Y - py * s + dy).toFixed(2) + 'px,0) scale(' + s.toFixed(5) + ')' };
  }
  function vals(y) {
    var M = C.M, o = {}, R = Math.PI / 180;
    var full = [-offX / S, -offY / S, vw / S, vh / S, 0], card = C.card || full;
    var f = seg(y, C.f0, C.f1);
    var fr = { x: lerp(card[0], full[0], f), y: lerp(card[1], full[1], f), w: lerp(card[2], full[2], f), h: lerp(card[3], full[3], f), r: lerp(card[4], 0, f) };
    var zIn = seg(y, C.z0, C.z1), zOut = seg(y, C.o0, C.o1), zA = zIn * (1 - zOut);
    var toB = seg(y, C.x0, C.x1), zB = seg(y, C.b0, C.b1);
    o.heroSt = 'opacity:' + (1 - clamp(Math.max(f, zIn) * (M ? 2.2 : 1.6))) + ';transform:translateY(' + (-40 * Math.max(f, zIn)) + 'px)' + (Math.max(f, zIn) > 0.6 ? ';visibility:hidden' : '');
    o.scrimSt = 'opacity:' + (1 - clamp(zIn * 2.5));
    var dx = fr.x - full[0], dy = fr.y - full[1];
    var ins = [dy, full[0] + full[2] - fr.x - fr.w, full[1] + full[3] - fr.y - fr.h, dx];
    var clip = f >= 1 ? 'none' : 'inset(' + ins.map(function (v) { return v.toFixed(1) + 'px'; }).join(' ') + ' round ' + fr.r.toFixed(1) + 'px)';
    // fotoet tones ut først når telefonen/PC-en i animasjonen har lagt seg helt over
    var hideA = sm(0.84, 1, zA), hideB = sm(0.84, 1, zB);
    o.frameSt = 'left:' + full[0] + 'px;top:' + full[1] + 'px;width:' + full[2] + 'px;height:' + full[3] + 'px;clip-path:' + clip + ';opacity:' + (1 - hideA);
    var cA = kb(cover(fr.w, fr.h, C.fyA, C.atA), fr.w, fr.h, 1 + 0.05 * toB);
    var zmA = zoom(cA, C.pc[0], C.pc[1], C.cx - fr.x, C.cy - fr.y, C.sA, zA, dx, dy);
    o.imgASt = zmA.css + ';opacity:' + (1 - toB);
    var sB0 = M ? Math.max(fr.w / 720, fr.h / 1280) : fr.h / 1280;
    var cB = M ? cover(fr.w, fr.h, C.fyB, C.atB) : { s: sB0, left: fr.w * C.bX - 360 * sB0, top: (fr.h - 1280 * sB0) / 2 };
    cB = kb(cB, fr.w, fr.h, 1 + 0.07 * (1 - toB));
    var zmB = zoom(cB, C.mc[0], C.mc[1], C.cx - fr.x, C.pcCy - fr.y, C.sB, zB, dx, dy);
    o.imgBSt = zmB.css + ';opacity:' + toB;
    var cBl = cover(fr.w, fr.h, 640, 0.5);
    o.blurSt = 'transform:translate(' + (cBl.left + dx) + 'px,' + (cBl.top + dy) + 'px) scale(' + cBl.s + ');opacity:' + (M ? 0 : toB * (1 - zB));
    var pShow = sm(0.66, 0.9, zA);
    // telefonen i animasjonen ligger nøyaktig over glasset i fotoet, og retter seg ut til slutt
    var gw = 140 * C.pScale, gh = 300 * C.pScale;
    var pSrc = [[150 - gw, 310 - gh], [150 + gw, 310 - gh], [150 + gw, 310 + gh], [150 - gw, 310 + gh]];
    var pEnd = pSrc.map(function (q) { return [q[0] + C.cx - 150, q[1] + C.cy - 310]; });


    var p1 = seg(y, C.e0, C.e1), p2 = seg(y, C.e2, C.e3), e = p1 * (1 - p2);
    var k = C.pScale * (1 - 0.3 * e), rx = 52 * e, rz = -30 * e;
    var pSet = sm(0.9, 1, zA), pMat;
    if (pSet >= 1) pMat = 'translate3d(' + (C.cx - 150 - C.pShift * e).toFixed(2) + 'px,' + (C.cy - 310 - C.pUp * e).toFixed(2) + 'px,0)';
    else pMat = homo(pSrc, mix(onBox(C.gq, zmA, full[0], full[1]), pEnd, pSet));
    var cz = Math.cos(rz * R), sz = Math.sin(rz * R), cxx = Math.cos(rx * R), sx = Math.sin(rx * R);
    o.perspSt = 'left:0;top:0;transform-origin:0 0;transform:' + pMat + ';opacity:' + pShow + (pShow < 0.01 ? ';visibility:hidden' : '');
    function proj(x, yy, i) {
      var X = (x - 150) * k, Y = (yy - 310) * k;
      var x1 = X * cz - Y * sz, y1 = X * sz + Y * cz;
      var y2 = y1 * cxx + C.drop * e - C.offs[i] * e, z2 = y1 * sx;
      var ff = 1800 / (1800 - z2);
      return [150 + x1 * ff, 310 + y2 * ff];
    }
    for (var i = 0; i < 5; i++) {
      o['ls' + i] = 'z-index:' + i + ';transform:translateY(' + (C.drop * e - C.offs[i] * e) + 'px) rotateX(' + rx + 'deg) rotateZ(' + rz + 'deg) scale(' + k + ')';
      var shown = clamp((p1 - 0.45 - i * 0.08) / 0.3) * (1 - clamp(p2 * 2.2));
      if (M) {
        o['lb' + i] = 'left:' + C.lLeft + 'px;top:' + (C.lTop + i * 42) + 'px;opacity:' + shown + ';z-index:20';
        o['lw' + i] = 'display:none';
        o['lt' + i] = 'left:14px;top:-1px;font-size:12px;padding:1px 6px';
      } else {
        var a = proj(C.anchor[i][0], C.anchor[i][1], i), tx = C.colX - a[0], ty = C.rows[i] - a[1];
        o['lb' + i] = 'left:0;top:0;transform:translate3d(' + a[0].toFixed(2) + 'px,' + (a[1] - 10).toFixed(2) + 'px,0);opacity:' + shown.toFixed(3) + ';z-index:20' + (shown < 0.01 ? ';visibility:hidden' : '');
        o['lw' + i] = 'width:1px;transform-origin:0 50%;transform:rotate(' + (Math.atan2(ty, tx) / R).toFixed(3) + 'deg) scaleX(' + Math.max(10, Math.hypot(tx, ty)).toFixed(2) + ')';
        o['lt' + i] = 'left:0;top:0;transform:translate(' + (tx + 8).toFixed(2) + 'px,' + (ty - 12).toFixed(2) + 'px)';
      }
    }
    o.appTxt = 'opacity:' + (clamp((p1 - 0.3) / 0.4) * (1 - clamp(p2 * 2)));
    o.pcTitle = 'opacity:' + (toB * (1 - clamp(zB * 2.5)));
    var pcIn = sm(0.66, 0.9, zB), out = seg(y, C.s1, C.s1 + 350), shr = M ? 0 : seg(y, C.s0 - 300, C.s0);
    var settle = sm(0.9, 1, zB); // PC-skjermen følger skjermen i fotoet, og retter seg ut til slutt
    var kf = C.pcK * (1 - C.shrK * shr) * (1 - 0.08 * out), fx = C.cx + C.shrX * shr, fy = C.pcCy;
    var mEnd = [[fx - 520 * kf, fy - 331 * kf], [fx + 520 * kf, fy - 331 * kf], [fx + 520 * kf, fy + 331 * kf], [fx - 520 * kf, fy + 331 * kf]];
    var mMat = settle >= 1 ? 'translate3d(' + mEnd[0][0].toFixed(2) + 'px,' + mEnd[0][1].toFixed(2) + 'px,0) scale(' + kf.toFixed(5) + ')'
      : homo([[0, 0], [1040, 0], [1040, 662], [0, 662]], mix(onBox(C.mq, zmB, full[0], full[1]), mEnd, settle));
    o.pcSt = 'left:0;top:0;width:1040px;height:662px;transform-origin:0 0;transform:' + mMat + ';opacity:' + (pcIn * (1 - out)) + (pcIn * (1 - out) < 0.01 ? ';visibility:hidden' : '');
    o.frameOut = 'opacity:' + (1 - hideB);
    var step = Math.max(0, Math.min(4, Math.floor((y - C.s0) / C.sLen)));
    for (i = 0; i < 5; i++) {
      o['v' + i] = 'opacity:' + (i === step ? 1 : 0);
      o['rail' + i] = i === step ? 'background:#0B4A38;color:#fff' : '';
      var co = i === step ? sm(0.9, 1, zB) * (1 - out) * (M ? 1 : shr) : 0;
      o['c' + i] = C.capPos + ';opacity:' + co + ';transform:translateY(' + (i === step ? 0 : 12) + 'px);transition:opacity .35s,transform .35s' + (co < 0.01 ? ';visibility:hidden' : '');
    }
    var o2 = {};
    // A og alt annet uendret; stilene i o
    return o;
  }
  var cur = null, lastT = 0;
  function target() { return rmq.matches ? 0 : Math.max(0, Math.min(C.track, (window.scrollY - top0) * C.H / vh)); }
  function tick(now) {
    raf = 0;
    if (!film) return;
    var t = target();
    var dt = lastT ? Math.min(64, now - lastT) : 16; lastT = now;
    if (cur === null || Math.abs(t - cur) > 2500) cur = t;
    else cur += (t - cur) * (1 - Math.exp(-dt / 105));
    if (Math.abs(t - cur) < 0.3) cur = t;
    draw(cur);
    if (cur !== t) raf = requestAnimationFrame(tick); else lastT = 0;
  }
  function render() { if (!raf) raf = requestAnimationFrame(tick); }
  function draw(y) {
    var o = vals(y);
    for (var i = 0; i < els.length; i++) {
      var el = els[i], v = o[el.k];
      if (v === undefined) continue;
      var css = el.b ? v + ';' + el.b : v;
      if (css !== el.last) { el.n.style.cssText = css; el.last = css; }
    }
  }
  function layout() {
    vw = document.documentElement.clientWidth; vh = window.innerHeight;
    S = Math.min(vw / C.W, vh / C.H);
    offX = (vw - C.W * S) / 2; offY = (vh - C.H * S) * C.vy;
    box.style.width = C.W + 'px'; box.style.height = C.H + 'px';
    box.style.transform = 'translate(' + offX + 'px,' + offY + 'px) scale(' + S + ')';
    var rm = rmq.matches;
    film.classList.toggle('f-rm', rm);
    film.style.height = rm ? vh + 'px' : (C.track * vh / C.H) + 'px';
    var hdr = document.querySelector('header.nav');
    var hh = hdr ? hdr.offsetHeight : 0;
    film.style.marginTop = (-hh) + 'px';
    top0 = film.getBoundingClientRect().top + window.scrollY;
    // ankrene (#skole og #okonomi) peker på riktig sted i filmen
    [].forEach.call(film.querySelectorAll('.f-anc'), function (a) {
      var st = +a.getAttribute('data-step');
      a.style.top = rm ? vh + 'px' : ((C.s0 + C.sLen * (st + 0.5)) * vh / C.H) + 'px';
    });
    cur = null; render();
  }
  function pick() {
    var want = mq.matches ? 'm' : 'd';
    films.forEach(function (f) {
      var on = f.getAttribute('data-mode') === want;
      f.hidden = !on;
      [].forEach.call(f.querySelectorAll('.f-anc'), function (a) { if (on) a.id = a.getAttribute('data-id'); else a.removeAttribute('id'); });
    });
    film = films.filter(function (f) { return !f.hidden; })[0];
    C = JSON.parse(film.getAttribute('data-cfg'));
    box = film.querySelector('.f-box');
    els = [].map.call(film.querySelectorAll('[data-s]'), function (n) { return { n: n, k: n.getAttribute('data-s'), b: n.getAttribute('data-b') || '' }; });
    layout();
  }
  window.addEventListener('scroll', render, { passive: true });
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var was = film; pick(); }, 120); });
  (mq.addEventListener ? mq.addEventListener('change', pick) : mq.addListener(pick));
  (rmq.addEventListener ? rmq.addEventListener('change', layout) : rmq.addListener(layout));
  pick();
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
})();
