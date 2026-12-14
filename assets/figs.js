// Small figures and playable scenes. Everything is drawn as SVG at load.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(parent, name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function v(name) { return 'var(--' + name + ')'; }
  function rng(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
  var calm = location.hash === '#demo' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function wait(ms) { return new Promise(function (r) { setTimeout(r, calm ? 0 : ms); }); }

  function tween(ms, step) {
    return new Promise(function (done) {
      if (calm) { step(1, 1); done(); return; }
      var t0 = null;
      function frame(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / ms);
        step(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, k);
        if (k < 1) requestAnimationFrame(frame); else done();
      }
      requestAnimationFrame(frame);
    });
  }
  function press(node, fn0) {
    var fn = function () { var st = node.closest('.stage'); if (st) st.classList.add('used'); fn0(); };
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function clicky(s, fn) {
    s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0'); s.classList.add('clicky');
    press(s, fn);
  }
  function arrow(svg, x, y) {
    el(svg, 'path', { d: 'M' + x + ' ' + (y || 55) + 'h15m-4 -3.5l4 3.5l-4 3.5', 'class': 'arr' });
  }

  var figs = {};

  // =====================================================================
  // HERO: sixty dots, rearranged on every click into the shapes this page is about
  // =====================================================================
  figs.hero = function (s) {
    var N = 60, r = rng(7), i, k, tones = ['sage', 'aegean', 'straw', 'lilac', 'peach'];
    var shapes = [], names = ['scattered again', 'tidied into a table', 'as a Hi-C contact map', 'as a sina plot', 'as a volleyball court'];
    var a = [];
    for (i = 0; i < N; i++) a.push([22 + r() * 196, 16 + r() * 148, 0.7 + r() * 0.9]);
    shapes.push(a);
    a = [];
    for (i = 0; i < N; i++) a.push([32 + (i % 12) * 16, 50 + Math.floor(i / 12) * 20, 1]);
    shapes.push(a);
    a = [];
    for (i = 0; i < 10; i++) for (k = 0; k < 10; k++) {
      var d = Math.abs(i - k);
      if (d <= 3 || d === 9) a.push([52.5 + k * 15, 22.5 + i * 15, d === 9 ? 0.85 : [1.55, 1.15, 0.8, 0.5][d]]);
    }
    shapes.push(a);
    a = [];
    for (i = 0; i < N; i++) {
      var g = Math.floor(i / 12), z = Math.max(-2.2, Math.min(2.2, gauss(r)));
      a.push([40 + g * 40 + (r() - 0.5) * 30 * Math.exp(-z * z / 2), [84, 100, 76, 96, 88][g] + z * [22, 15, 26, 18, 22][g], 0.85]);
    }
    shapes.push(a);
    a = [];
    for (i = 0; i < 12; i++) a.push([30 + i * 15, 45, 0.6], [210 - i * 15, 135, 0.6]);
    for (i = 0; i < 6; i++) a.push([210, 45 + i * 15, 0.6], [30, 135 - i * 15, 0.6]);
    for (i = 1; i < 6; i++) a.push([120, 45 + i * 15, 0.6]);
    for (i = 1; i < 4; i++) a.push([90, 45 + i * 22.5, 0.6], [150, 45 + i * 22.5, 0.6]);
    a.push([18, 118, 1.15]);
    [55, 102, 138, 185].forEach(function (x) { [66, 90, 114].forEach(function (y) { a.push([x, y, 1.9]); }); });
    shapes.push(a);
    var dots = [];
    for (i = 0; i < N; i++) {
      var c = el(s, 'circle', { r: 3, style: 'fill:' + v(tones[Math.floor(i / 12)]) });
      c.style.transitionDelay = (i * 7) + 'ms';
      dots.push(c);
    }
    var pre = /h=(\d)/.exec(location.search), at = pre ? +pre[1] % 5 : 0, cap = document.getElementById('hero-what');
    function show() {
      shapes[at].forEach(function (p, n) { dots[n].style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) scale(' + p[2].toFixed(2) + ')'; });
    }
    show();
    clicky(s, function () { at = (at + 1) % shapes.length; show(); if (cap) cap.textContent = names[at]; });
  };

  // =====================================================================
  // WORK
  // =====================================================================

  // Loose files fall into one tidy table, and scatter again.
  figs.w1 = function (s) {
    var r = rng(11), i, j, n = 0;
    s.classList.add('w1');
    for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) {
      var x = 13 + j * 17, y = 15 + i * 13;
      var dx = (r() - 0.5) * 60 + (55 - (x + 7.5)) * 0.35, dy = (r() - 0.5) * 44 + (40 - (y + 5.5)) * 0.2;
      var c = el(s, 'rect', { x: x, y: y, width: 15, height: 11, rx: 1.2, 'class': i === 0 ? 'hd' : '' });
      c.style.setProperty('--m', 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) rotate(' + ((r() - 0.5) * 80).toFixed(0) + 'deg)');
      c.style.transitionDelay = (n++ * 18) + 'ms';
    }
    clicky(s, function () { s.classList.toggle('tidy'); });
  };

  // A portal of tiles; opening one shows the application behind it.
  figs.w2 = function (s) {
    var r = rng(3), i;
    s.classList.add('w2');
    el(s, 'rect', { x: 4, y: 6, width: 102, height: 68, rx: 4, 'class': 'frame' });
    el(s, 'line', { x1: 4, x2: 106, y1: 17, y2: 17, 'class': 'stem' });
    for (i = 0; i < 3; i++) el(s, 'circle', { cx: 11 + i * 6, cy: 11.5, r: 1.7, style: 'fill:' + v('line') });
    var tiles = el(s, 'g', { 'class': 'tiles' }), tone = ['sage', 'aegean', 'peach', 'straw', 'lilac', 'aegean'];
    for (i = 0; i < 6; i++) {
      var tx = 12 + (i % 3) * 30.5, ty = 24 + Math.floor(i / 3) * 23;
      el(tiles, 'rect', { x: tx, y: ty, width: 25, height: 18, rx: 2, 'class': 'tile' });
      el(tiles, 'rect', { x: tx, y: ty, width: 25, height: 4.5, rx: 2, style: 'fill:' + v(tone[i]) });
      el(tiles, 'rect', { x: tx + 3.5, y: ty + 9, width: 13, height: 2, rx: 1, style: 'fill:' + v('line') });
      el(tiles, 'rect', { x: tx + 3.5, y: ty + 13, width: 8, height: 2, rx: 1, style: 'fill:' + v('line') });
    }
    var app = el(s, 'g', { 'class': 'app' });
    for (i = 0; i < 4; i++) el(app, 'rect', { x: 10, y: 24 + i * 8, width: i === 1 ? 20 : 15, height: 3.4, rx: 1.7, style: 'fill:' + v(i === 1 ? 'aegean' : 'line') });
    el(app, 'path', { d: 'M38 24v44h62', 'class': 'stem' });
    for (i = 0; i < 70; i++) {
      var gx = gauss(r), up = Math.min(38, Math.abs(gx) * (6 + r() * 14) + r() * 5), big = Math.abs(gx) > 1 && up > 17;
      var d = el(app, 'circle', { cx: Math.max(41, Math.min(98, 69 + gx * 13)), cy: 65 - up, r: 1.7, style: 'fill:' + v(big ? 'peach' : 'aegean') });
      d.style.setProperty('--o', big ? 1 : 0.55);
      d.style.transitionDelay = (300 + (38 - up) * 14) + 'ms';
    }
    clicky(s, function () { s.classList.toggle('open'); });
  };

  // Ask, wait, get an answer. Each question gets a different kind of answer.
  figs.w3 = function (s) {
    s.classList.add('w3');
    el(s, 'rect', { x: 46, y: 6, width: 60, height: 20, rx: 7, style: 'fill:' + v('line') });
    var q1 = el(s, 'rect', { x: 54, y: 12, width: 44, height: 2.6, rx: 1.3, 'class': 'qline' });
    var q2 = el(s, 'rect', { x: 54, y: 17.5, width: 26, height: 2.6, rx: 1.3, 'class': 'qline' });
    var typing = el(s, 'g', { 'class': 'typing' });
    el(typing, 'rect', { x: 4, y: 32, width: 34, height: 18, rx: 7, style: 'fill:' + v('peach') });
    [13, 21, 29].forEach(function (cx, i) { el(typing, 'circle', { cx: cx, cy: 41, r: 2, 'class': 'tdot', style: 'animation-delay:' + i * 0.15 + 's' }); });
    var ans = el(s, 'g', { 'class': 'answer' });
    el(ans, 'rect', { x: 4, y: 32, width: 80, height: 42, rx: 7, style: 'fill:' + v('peach') });
    var a1 = el(ans, 'rect', { x: 12, y: 40, width: 60, height: 2.6, rx: 1.3, 'class': 'aline' });
    var a2 = el(ans, 'rect', { x: 12, y: 46, width: 48, height: 2.6, rx: 1.3, 'class': 'aline' });
    var charts = [el(ans, 'g', {}), el(ans, 'g', {}), el(ans, 'g', {})];
    [9, 15, 6, 12, 4].forEach(function (h, i) { el(charts[0], 'rect', { x: 13 + i * 7, y: 68 - h, width: 4.6, height: h, rx: 1, 'class': 'aline' }); });
    el(charts[1], 'path', { d: 'M13 66l9 -5l8 2l9 -9l9 3l10 -6', 'class': 'apath' });
    var r = rng(9);
    [18, 34, 50].forEach(function (cx) { for (var i = 0; i < 9; i++) el(charts[2], 'circle', { cx: cx + gauss(r) * 3.2, cy: 61 + gauss(r) * 3.6, r: 1.5, 'class': 'aline' }); });
    var k = 0, busy = false, qs = [[44, 26], [36, 40], [46, 18]], as = [[60, 48], [52, 58], [62, 36]];
    function show() {
      charts.forEach(function (g, i) { g.style.display = i === k % 3 ? '' : 'none'; });
      q1.setAttribute('width', qs[k % 3][0]); q2.setAttribute('width', qs[k % 3][1]);
      a1.setAttribute('width', as[k % 3][0]); a2.setAttribute('width', as[k % 3][1]);
    }
    show(); s.classList.add('answered');
    clicky(s, function () {
      if (busy) return;
      busy = true; k++;
      s.classList.remove('answered'); show(); s.classList.add('typing');
      wait(1100).then(function () { s.classList.remove('typing'); s.classList.add('answered'); busy = false; });
    });
  };

  // =====================================================================
  // RESEARCH
  // =====================================================================

  // A gene has two copies and goes silent only when both are hit. Across many
  // tumours, the search finds the genes that are switched off again and again,
  // then ranks them.
  figs.wg = function (s) {
    var r = rng(17), i, c;
    s.setAttribute('viewBox', '0 0 400 110'); s.classList.add('r1');
    [[20, 0, 0], [52, 1, 0], [84, 1, 1]].forEach(function (st) {
      [st[0] - 6.5, st[0] + 1.5].forEach(function (y, copy) {
        el(s, 'rect', { x: 4, y: y, width: 50, height: 5, rx: 2.5, 'class': 'copy' });
        el(s, 'rect', { x: 21, y: y - 0.6, width: 16, height: 6.2, rx: 1.2, 'class': 'gene' + (st[1 + copy] ? ' dead' : '') });
      });
      var off = st[1] && st[2];
      el(s, 'circle', { cx: 68, cy: st[0], r: 4.4, 'class': 'lamp' + (off ? ' off' : '') });
      el(s, 'text', { x: 77, y: st[0] + 2.6, 'class': 'tiny' }).textContent = off ? 'off' : 'on';
    });
    arrow(s, 99);
    var types = ['lilac', 'lilac', 'aegean', 'aegean', 'aegean', 'peach', 'peach', 'straw', 'straw', 'sage', 'sage', 'sage'];
    var x0 = 126, cw = 13.2, step = 15.6, y0 = 20, rh = 14.5, n = types.length;
    types.forEach(function (tone, col) { el(s, 'rect', { x: x0 + col * step, y: 9, width: cw, height: 3.4, rx: 1.2, style: 'fill:' + v(tone) }); });
    var both = [0.1, 0.5, 0.08, 0.85, 0.05, 0.2], one = [0.3, 0.3, 0.25, 0.1, 0.2, 0.3], rows = [];
    for (i = 0; i < 6; i++) {
      var g = el(s, 'g', { 'class': 'row' }), y = y0 + i * rh, count = 0;
      for (c = 0; c < n; c++) {
        var u = r(), dbl = u < both[i], single = !dbl && u < both[i] + one[i], top = r() < 0.5;
        if (dbl) count++;
        var a = el(g, 'rect', { x: x0 + c * step, y: y, width: cw, height: 4.4, rx: 1, 'class': 'al' + (dbl ? ' hit dbl' : single && top ? ' hit' : '') });
        var b = el(g, 'rect', { x: x0 + c * step, y: y + 5.4, width: cw, height: 4.4, rx: 1, 'class': 'al' + (dbl ? ' hit dbl' : single && !top ? ' hit' : '') });
        a.style.transitionDelay = b.style.transitionDelay = (c * 70) + 'ms';
      }
      el(g, 'rect', { x: 320, y: y, width: Math.max(2, count * 6.2), height: 9.8, rx: 1.5, 'class': 'sum' + (count >= 5 ? ' top' : '') });
      rows.push({ g: g, i: i, count: count });
    }
    rows.slice().sort(function (p, q) { return q.count - p.count || p.i - q.i; }).forEach(function (row, rank) {
      row.g.style.setProperty('--t', 'translateY(' + ((rank - row.i) * rh).toFixed(1) + 'px)');
    });
    clicky(s, function () { s.classList.toggle('found'); });
  };

  // Two chromosomes, the Hi-C map they produce, and the same after they break and
  // swap ends: new contacts light up off the diagonal, which is how the map gives
  // the rearrangement away.
  figs.d3 = function (s) {
    var i, j;
    s.setAttribute('viewBox', '0 0 400 110'); s.classList.add('r2');
    el(s, 'circle', { cx: 52, cy: 55, r: 45, 'class': 'nuc' });
    // Two chromosomes, each a fibre folded into its own half of the nucleus, in the
    // same five shades as the map axes and the straightened copies. The last two
    // stretches of each sit in a group so they can break off and change partners.
    var X0 = 20.5, STEP = 7, RAD = 3.5, BOT = 47;
    function fibre(k, flip) {
      var xa = X0 + STEP * 2 * k, xb = xa + STEP, xm = (xa + xb) / 2 - 52;
      var top = 55 - Math.sqrt(37 * 37 - xm * xm) + RAD;
      var Y = function (y) { return (flip ? 110 - y : y).toFixed(1); };
      var d = 'M' + xa + ' ' + Y(BOT) + 'V' + Y(top) + 'A' + RAD + ' ' + RAD + ' 0 0 ' + (flip ? 0 : 1) + ' ' + xb + ' ' + Y(top) + 'V' + Y(BOT);
      if (k !== 2 && k !== 4) d += 'A' + RAD + ' ' + RAD + ' 0 0 ' + (flip ? 1 : 0) + ' ' + (xb + STEP) + ' ' + Y(BOT);
      return d;
    }
    var link = function (flip) { return 'M' + (X0 + STEP * 5) + ' ' + (flip ? 110 - BOT : BOT) + 'A' + RAD + ' ' + RAD + ' 0 0 ' + (flip ? 1 : 0) + ' ' + (X0 + STEP * 6) + ' ' + (flip ? 110 - BOT : BOT); };
    var shade = function (tone, k) { return 'stroke:color-mix(in srgb,' + v(tone) + ' ' + Math.round((0.55 + k * 0.11) * 100) + '%,' + v('paper') + ')'; };
    var far = el(s, 'g', { 'class': 'dist' });
    [0, 1].forEach(function (c) {
      var tone = c ? 'straw' : 'sage';
      for (var k = 4; k >= 0; k--) el(k > 2 ? far : s, 'path', { d: fibre(k, c), 'class': 'chrom', style: shade(tone, k) });
      el(s, 'path', { d: link(c), 'class': 'chrom', style: shade(tone, 2) });
    });
    arrow(s, 112);
    var ox = 158, oy = 18, cs = 8.6, chr = function (b) { return b < 5 ? 0 : 1; };
    var derPos = {}, derChr = {};
    [[0, 1, 2, 8, 9], [5, 6, 7, 3, 4]].forEach(function (der, dc) { der.forEach(function (b, p) { derPos[b] = p; derChr[b] = dc; }); });
    function contact(same, dist, bonus) { return same ? Math.min(1, Math.max(0.07, 1 - dist * 0.21) + bonus) : 0.05; }
    for (i = 0; i < 10; i++) {
      var tone = chr(i) ? 'straw' : 'sage', op = 0.55 + (i % 5) * 0.11;
      el(s, 'rect', { x: ox + i * cs + 0.4, y: oy - 7, width: cs - 0.8, height: 3.4, style: 'fill:' + v(tone), opacity: op });
      el(s, 'rect', { x: ox - 7, y: oy + i * cs + 0.4, width: 3.4, height: cs - 0.8, style: 'fill:' + v(tone), opacity: op });
      for (j = 0; j < 10; j++) {
        var cell = el(s, 'rect', { x: ox + j * cs + 0.4, y: oy + i * cs + 0.4, width: cs - 0.8, height: cs - 0.8, 'class': 'cell' });
        cell.style.setProperty('--a', contact(chr(i) === chr(j), Math.abs(i - j), 0.1).toFixed(2));
        cell.style.setProperty('--b', contact(derChr[i] === derChr[j], Math.abs(derPos[i] - derPos[j]), chr(i) === chr(j) ? 0.1 : 0).toFixed(2));
      }
    }
    arrow(s, 258);
    for (i = 0; i < 10; i++) {
      var k = i % 5, row = chr(i);
      el(s, 'rect', { x: 292 + k * 21.4, y: row ? 68 : 32, width: 19.6, height: 10, rx: 3,
        style: 'fill:' + v(row ? 'straw' : 'sage'), opacity: 0.55 + k * 0.11, 'class': 'seg' + (k > 2 ? (row ? ' up' : ' down') : '') });
    }
    el(s, 'path', { d: 'M355.3 27v20M355.3 63v20', 'class': 'cut' });
    clicky(s, function () { s.classList.toggle('sv'); });
  };

  // A gene far from its enhancer stays quiet. Fold the DNA into a loop so the two
  // touch, and the gene switches on.
  figs.gr = function (s) {
    s.setAttribute('viewBox', '0 0 400 110'); s.classList.add('r3');
    var y0 = 80, R = 160 / (2 * Math.PI), N = 96, i;
    var dna = el(s, 'path', { 'class': 'dna' });
    var left = el(s, 'g', {}), right = el(s, 'g', {});
    [34, 52, 66].forEach(function (x) { el(left, 'rect', { x: x, y: y0 - 2.5, width: 6, height: 5, rx: 1, style: 'fill:' + v('line') }); });
    el(left, 'circle', { cx: 104, cy: y0, r: 9, 'class': 'glow' });
    el(left, 'circle', { cx: 104, cy: y0, r: 5.2, style: 'fill:' + v('peach') });
    el(right, 'path', { d: 'M276 ' + y0 + 'v-12h9m-3.5 -3.5l3.5 3.5l-3.5 3.5', 'class': 'mark' });
    el(right, 'line', { x1: 284, x2: 352, y1: y0, y2: y0, 'class': 'genebody' });
    [0, 1, 2].forEach(function (n) {
      el(right, 'path', { d: 'M' + (296 + n * 20) + ' ' + (y0 - 10) + 'q3 -4 6 0t6 0t6 0', 'class': 'rna', style: 'animation-delay:' + n * 0.5 + 's' });
    });
    var ring = el(s, 'ellipse', { cx: 200, cy: y0, rx: 8, ry: 5, 'class': 'ring' });
    function draw(k) {
      var pts = [];
      for (i = 0; i <= N; i++) {
        var q = 360 * i / N, sx = 20 + q, sy = y0, lx, ly;
        if (q < 90) { lx = 110 + q; ly = y0; }
        else if (q > 250) { lx = q - 50; ly = y0; }
        else { var th = (q - 90) / 160 * 2 * Math.PI; lx = 200 - R * Math.sin(th); ly = y0 - R + R * Math.cos(th); }
        pts.push((sx + (lx - sx) * k).toFixed(1) + ' ' + (sy + (ly - sy) * k).toFixed(1));
      }
      dna.setAttribute('d', 'M' + pts.join('L'));
      left.setAttribute('transform', 'translate(' + (90 * k).toFixed(1) + ' 0)');
      right.setAttribute('transform', 'translate(' + (-70 * k).toFixed(1) + ' 0)');
      ring.setAttribute('opacity', Math.max(0, k * 2 - 1).toFixed(2));
    }
    draw(0);
    var on = false, busy = false;
    clicky(s, function () {
      if (busy) return;
      busy = true;
      if (on) {
        s.classList.remove('on'); on = false;
        tween(800, function (e) { draw(1 - e); }).then(function () { busy = false; });
      } else {
        tween(900, function (e) { draw(e); }).then(function () { s.classList.add('on'); on = true; busy = false; });
      }
    });
  };

  // SinaPlot: every observation on one line per group, then spread sideways in
  // proportion to the local density. Each spread draws a new sample.
  figs.sina = function (s) {
    s.classList.add('sn');
    var tones = ['sage', 'aegean', 'straw', 'peach'], centres = [56, 152, 248, 344];
    var mixes = [[[0.62, 0.12, 1]], [[0.74, 0.08, 0.6], [0.34, 0.09, 0.4]], [[0.48, 0.16, 1]], [[0.3, 0.07, 0.5], [0.68, 0.1, 0.5]]];
    var seed = 1005, r = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    el(s, 'line', { x1: 14, x2: 386, y1: 104, y2: 104, 'class': 'stem' });
    var layer = el(s, 'g', {});
    function sample() {
      while (layer.firstChild) layer.removeChild(layer.firstChild);
      mixes.forEach(function (mix, gi) {
        var ys = [];
        while (ys.length < 46 + gi * 6) {
          var u = r(), acc = 0, m = mix[0];
          for (var q = 0; q < mix.length; q++) { acc += mix[q][2]; if (u <= acc) { m = mix[q]; break; } }
          var y = m[0] + m[1] * gauss(r);
          if (y > 0.04 && y < 0.96) ys.push(y);
        }
        var dens = ys.map(function (y) { return ys.reduce(function (a, z) { var d = (y - z) / 0.05; return a + Math.exp(-0.5 * d * d); }, 0); });
        var dmax = Math.max.apply(null, dens);
        ys.forEach(function (y, i) {
          var c = el(layer, 'circle', { cx: centres[gi], cy: (98 - y * 90).toFixed(1), r: 3, style: 'fill:' + v(tones[gi]) });
          c.style.setProperty('--dx', ((r() * 2 - 1) * 36 * dens[i] / dmax).toFixed(1) + 'px');
          c.style.transitionDelay = Math.round((1 - y) * 250) + 'ms';
        });
      });
    }
    sample();
    var busy = false;
    clicky(s, function () {
      if (busy) return;
      if (!s.classList.contains('spread')) { s.classList.add('spread'); return; }
      busy = true; s.classList.remove('spread');
      wait(950).then(function () { seed = Math.floor(Math.random() * 4294967296); sample(); busy = false; });
    });
  };

  Array.prototype.forEach.call(document.querySelectorAll('svg[data-fig]'), function (s) {
    var f = figs[s.getAttribute('data-fig')];
    if (f) f(s);
  });

  // =====================================================================
  // VOLLEYBALL: click the coach to play a point. Every point plays out differently.
  // =====================================================================
  (function () {
    var svg = document.getElementById('court'), score = document.getElementById('score');
    if (!svg) return;
    function mirror(p) { return [220 - p[0], 120 - p[1]]; }
    function same(p) { return p; }
    // Spots in rotation order for the left team: 4, 3, 2 at the net, then 1, 6, 5 at the back.
    var base = [[95, 30], [95, 60], [95, 90], [50, 90], [50, 60], [50, 30]];
    function team(tone, flip) {
      var t = { spots: base.map(flip ? mirror : same), frame: flip ? mirror : same, turn: 0, pts: 0, players: [] };
      for (var i = 0; i < 6; i++) t.players.push({ node: el(svg, 'circle', { r: 5, 'class': tone }), x: 0, y: 0 });
      return t;
    }
    function put(p, x, y) { p.x = x; p.y = y; p.node.setAttribute('cx', x.toFixed(1)); p.node.setAttribute('cy', y.toFixed(1)); }
    function at(t, spot) { return t.players[((spot - t.turn) % 6 + 6) % 6]; }
    function home(t, i) { return t.spots[(i + t.turn) % 6]; }
    function move(list, ms) {
      var from = list.map(function (m) { return [m[0].x, m[0].y]; });
      return tween(ms, function (e) {
        list.forEach(function (m, i) { put(m[0], from[i][0] + (m[1][0] - from[i][0]) * e, from[i][1] + (m[1][1] - from[i][1]) * e); });
      });
    }
    function settle(t, ms) { return move(t.players.map(function (p, i) { return [p, home(t, i)]; }), ms); }
    function nearest(players, pt) {
      return players.slice().sort(function (a, b) {
        return Math.hypot(a.x - pt[0], a.y - pt[1]) - Math.hypot(b.x - pt[0], b.y - pt[1]);
      });
    }

    var us = team('p-us', false), them = team('p-them', true);
    [us, them].forEach(function (t) { t.players.forEach(function (p, i) { var h = home(t, i); put(p, h[0], h[1]); }); });
    var ball = el(svg, 'circle', { r: 2.8, 'class': 'ball', opacity: 0 }), bpos = [0, 0];
    function setBall(p) { bpos = p.slice(); ball.setAttribute('cx', p[0].toFixed(1)); ball.setAttribute('cy', p[1].toFixed(1)); }
    function fly(to, ms, lift) {
      var from = bpos.slice();
      return tween(ms, function (e, k) {
        setBall([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]);
        ball.setAttribute('r', (2.8 * (1 + lift * Math.sin(Math.PI * k))).toFixed(2));
      });
    }
    function pick(options) {                 // [[weight, value], ...]
      var total = options.reduce(function (a, o) { return a + o[0]; }, 0), x = Math.random() * total;
      for (var i = 0; i < options.length; i++) { x -= options[i][0]; if (x <= 0) return options[i][1]; }
      return options[0][1];
    }
    var log = [];

    // One attack by team T against team D. Resolves with the team that wins the point.
    // All coordinates are written for a team on the left attacking to the right.
    async function attack(T, D, depth, script) {
      var F = T.frame, dir = T === us ? 1 : -1;
      var kind = script ? script.kind : pick([[5, 'outside'], [3, 'quick'], [2, 'pipe']]);
      var hitter = kind === 'outside' ? at(T, 0) : kind === 'quick' ? at(T, 1) : at(T, 4);
      var hy = kind === 'outside' ? 30 : kind === 'quick' ? 57 : 62, hx = kind === 'pipe' ? 85 : 101;
      var blockers = nearest([at(D, 0), at(D, 1), at(D, 2)], F([116, hy])).slice(0, 2);
      move([[hitter, F([hx, hy])], [blockers[0], F([116, hy - 5.5])], [blockers[1], F([116, hy + 5.5])]], kind === 'quick' ? 380 : 540);
      await fly(F([hx + 3, hy]), kind === 'quick' ? 400 : 580, kind === 'quick' ? 0.5 : 0.9);
      var outcome = script ? script.outcome : pick(depth < 2
        ? [[38, 'kill'], [20, 'blockout'], [16, 'stuff'], [26, 'dug']]
        : [[55, 'kill'], [25, 'blockout'], [20, 'stuff']]);
      log.push(kind + ' ' + outcome);
      if (outcome === 'blockout') {
        await fly(F([112.5, hy + 0.5]), 110, 0);
        await fly(F([146 + Math.random() * 12, hy < 60 ? 4 : 116]), 420, 0.5);
        return T;
      }
      if (outcome === 'stuff') {
        await fly(F([112.5, hy + 0.5]), 110, 0);
        await fly(F([99, hy + 10]), 200, 0);
        await wait(250);
        return D;
      }
      var land = F([146 + Math.random() * 40, 24 + Math.random() * 72]);
      if (outcome === 'kill') {
        await fly(land, 240, 0);
        await fly([land[0] + 14 * dir, land[1] + 3], 320, 0.25);
        return T;
      }
      // dug: the defence keeps the ball alive and attacks back
      var digger = nearest([at(D, 3), at(D, 4), at(D, 5)], land)[0];
      move([[digger, land]], 260);
      await fly(land, 280, 0);
      var setter = at(D, 2), setSpot = D.frame([94, 66]);
      move([[setter, setSpot]].concat(T.players.map(function (p, i) { return [p, home(T, i)]; })), 520);
      await fly(setSpot, 560, 0.9);
      return attack(D, T, depth + 1);
    }

    // A whole point: serve, then whatever follows.
    async function point(S, R, script) {
      var F = R.frame, dir = R === us ? 1 : -1, server = at(S, 3);
      await move([[server, F([210, 30])]], 350);
      setBall(F([205, 30])); ball.setAttribute('opacity', 1);
      await wait(250);
      var serve = script ? 'in' : pick([[84, 'in'], [8, 'ace'], [8, 'net']]);
      log.push('serve ' + serve);
      if (serve === 'net') {
        await fly(F([113, 34]), 520, 0.6);
        await fly(F([118, 38]), 260, 0);
        return R;
      }
      var lane = script ? 4 : pick([[1, 3], [1, 4], [1, 5]]);
      var spot = base[lane], land = F([spot[0] + 6 + Math.random() * 8, spot[1] + (Math.random() - 0.5) * 12]);
      var passer = at(R, lane);
      if (serve === 'ace') {
        move([[passer, [(passer.x + land[0]) / 2, (passer.y + land[1]) / 2]]], 700);
        await fly(land, 760, 1.1);
        await fly([land[0] - 16 * dir, land[1] + 5], 340, 0.25);
        return S;
      }
      var setter = at(R, 2), setSpot = F([94, 66]);
      move([[passer, [land[0] - 3 * dir, land[1]]], [setter, setSpot]], 700);
      await fly(land, 800, 1.1);
      move([[server, S.spots[3]]], 500);
      await fly(setSpot, 520, 0.7);
      return attack(R, S, 0, script);
    }

    var serving = them, receiving = us, busy = false, first = true;
    var coach = document.getElementById('coach');
    async function play() {
      if (busy) return;
      busy = true;
      coach.classList.remove('hint');
      // The first point is always the same: pass, set, outside hit, block-out.
      var winner = await point(serving, receiving, first ? { kind: 'outside', outcome: 'blockout' } : null);
      first = false;
      winner.pts++;
      if (score) score.textContent = us.pts + ' : ' + them.pts;
      ball.setAttribute('opacity', 0);
      await Promise.all([settle(us, 450), settle(them, 450)]);
      if (winner !== serving) {              // side-out: the receiving team rotates and takes the serve
        winner.turn++;
        await settle(winner, 650);
        receiving = serving; serving = winner;
      }
      busy = false;
    }
    press(coach, play);

    // Test hook: index.html#demo plays 40 points instantly and records what happened.
    if (location.hash === '#demo') {
      (async function () {
        for (var i = 0; i < 40; i++) await play();
        svg.setAttribute('data-log', log.join(' | '));
      })();
    }
  })();

  // =====================================================================
  // FILM: click the camera to expose a frame and develop a print
  // =====================================================================
  (function () {
    var cam = document.getElementById('camera');
    if (!cam) return;
    var frames = document.querySelectorAll('#film .neg'), img = document.getElementById('print-img');
    // Each tone is a print colour and its colour negative: the inverted tone under an orange mask.
    var tone = {
      aegean: [v('aegean'), '#b9774f'], sage: [v('sage'), '#9a5f6b'], straw: [v('straw'), '#4a5a86'],
      peach: [v('peach'), '#4f8591'], lilac: [v('lilac'), '#8f8a4a'], white: ['#ffffff', '#3a3f45'],
      ink: [v('ink'), '#e2c4a4'], soft: [v('soft'), '#b89a84']
    };
    function R(t, x, y, w, h) { return [t, 'rect', { x: x, y: y, width: w, height: h }]; }
    function C(t, cx, cy, r) { return [t, 'circle', { cx: cx, cy: cy, r: r }]; }
    function P(t, pts) { return [t, 'polygon', { points: pts }]; }
    function house(t, x0, x1, eave) {          // a gabled front with two windows
      var mid = (x0 + x1) / 2;
      return [P(t, [x0, 18, x0, eave, mid, eave - 3, x1, eave, x1, 18].join(' ')),
        R('soft', mid - 1.7, eave + 1.6, 1.1, 1.5), R('soft', mid + 0.6, eave + 1.6, 1.1, 1.5)];
    }
    // Every picture is drawn in the 27 by 23 frame of the negative; the print is the same drawing, enlarged.
    var pictures = [
      // the sea
      [R('aegean', 0, 0, 27, 14), R('sage', 0, 14, 27, 9), C('straw', 19, 7, 2.6)],
      // mountains at dusk
      [R('peach', 0, 0, 27, 23), C('white', 6, 5.5, 2.2), P('lilac', '8,23 19.5,6.5 31,23'), P('white', '19.5,6.5 17.2,9.8 18.6,9.1 19.6,10.3 20.7,9.1 21.8,9.8'),
        P('aegean', '-4,23 8,10 20,23'), P('white', '8,10 5.2,13 6.9,12.2 8,13.5 9.2,12.2 10.8,13'), R('sage', 0, 20, 27, 3)],
      // a portrait
      [R('straw', 0, 0, 27, 23), [ 'aegean', 'ellipse', { cx: 13.5, cy: 24, rx: 9.5, ry: 7.6 } ], R('peach', 12, 13, 3, 4.4), C('peach', 13.5, 10, 4.6),
        [ 'ink', 'path', { d: 'M8.6 10.4A4.9 4.9 0 0 1 18.4 10.4Q16.6 7.2 13 7.6Q10 8 8.6 10.4Z' } ]],
      // gabled houses on a harbour
      [R('lilac', 0, 0, 27, 23), R('aegean', 0, 18, 27, 5)].concat(
        house('peach', 2, 8, 9.5), house('straw', 8, 14, 7.5), house('sage', 14, 19.5, 10.5), house('white', 19.5, 25, 8.5),
        [R('white', 3, 20, 8, 0.5), R('white', 14, 21.3, 6, 0.5)])
    ];
    function draw(group, picture, side) {
      while (group.firstChild) group.removeChild(group.firstChild);
      picture.forEach(function (sh) { el(group, sh[1], sh[2]).style.fill = tone[sh[0]][side]; });
    }
    var n = 0, k = -1;
    function expose() {
      if (n >= frames.length) {                       // a new roll
        Array.prototype.forEach.call(frames, function (f) { f.classList.remove('exp'); });
        n = 0;
      }
      k = (k + 1) % pictures.length;
      var f = frames[n++];
      draw(f.querySelector('.img'), pictures[k], 1);
      void f.getBoundingClientRect(); f.classList.add('exp');
      img.classList.remove('develop'); void img.getBoundingClientRect();
      draw(img, pictures[k], 0);
      img.classList.add('develop');
    }
    expose();
    press(cam, function () {
      cam.classList.remove('hint'); cam.classList.remove('snap');
      void cam.getBoundingClientRect(); cam.classList.add('snap');
      expose();
    });
  })();

  // =====================================================================
  // GAMES: press power
  // =====================================================================
  (function () {
    var room = document.getElementById('room'), btn = document.getElementById('power');
    if (!room || !btn) return;
    var game = -1;
    press(btn, function () {
      btn.classList.remove('hint');
      if (room.classList.contains('on')) { room.classList.remove('on'); return; }
      room.classList.remove('g' + game);
      game = (game + 1) % 4;
      room.classList.add('g' + game); room.classList.add('on');
    });
  })();

  // Research dots: show the paper's title on hover or focus. On touch, the
  // first tap shows the title under the dots and the second tap opens it.
  var cap = document.getElementById('paper-title');
  if (cap) {
    var idle = cap.textContent, picked = null, lastType = 'mouse';
    var unpick = function () {
      if (!picked) return;
      picked.classList.remove('picked');
      picked.parentNode.querySelector('.ptitle').textContent = '';
      cap.textContent = idle;
      picked = null;
    };
    Array.prototype.forEach.call(document.querySelectorAll('.pdots'), function (p) {
      var t = document.createElement('span');
      t.className = 'ptitle';
      t.setAttribute('aria-live', 'polite');
      p.appendChild(t);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.pd'), function (a) {
      var title = a.getAttribute('title');
      a.removeAttribute('title');
      var on = function () { cap.textContent = title; }, off = function () { if (picked !== a) cap.textContent = idle; };
      a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(); });
      a.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') off(); });
      a.addEventListener('focus', function () { if (lastType === 'mouse') on(); });
      a.addEventListener('blur', off);
      a.addEventListener('click', function (e) {
        if (lastType === 'mouse' || picked === a) return;
        e.preventDefault();
        unpick();
        picked = a;
        a.classList.add('picked');
        a.parentNode.querySelector('.ptitle').textContent = title + ' · tap again to open';
      });
    });
    document.addEventListener('pointerdown', function (e) {
      lastType = e.pointerType || 'mouse';
      if (picked && !e.target.closest('.pd')) unpick();
    }, true);
  }

  // On touch screens the hints say "tap", not "click".
  if (window.matchMedia && matchMedia('(hover: none)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-hint]'), function (st) {
      st.setAttribute('data-hint', st.getAttribute('data-hint').replace(/^click/, 'tap'));
    });
    var hw = document.getElementById('hero-what');
    if (hw) hw.textContent = hw.textContent.replace(/^click/, 'tap');
    Array.prototype.forEach.call(document.querySelectorAll('.verb'), function (v) { v.textContent = 'tap'; });
  }

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Test hook: index.html#demo also puts every figure in its second state.
  if (location.hash === '#demo') {
    Array.prototype.forEach.call(document.querySelectorAll('svg.clicky, #power, #camera'), function (s) { s.dispatchEvent(new Event('click')); });
    var g = /g=(\d)/.exec(location.search);
    if (g) { var room = document.getElementById('room'); room.classList.remove('g0'); room.classList.add('g' + g[1]); }
  }
})();
