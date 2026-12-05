// Scroll motion: words fly in and gather, numbers count up from 0, blocks glide in, photos drift (parallax), cards tilt.
(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;
  if (reduce) { root.classList.add('fx-off'); return; }
  root.classList.add('fx-on');
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var main = document.getElementById('main') || document.body;

  // ----- 1. words scatter in and gather -----
  function split(el) {
    if (el.classList.contains('fx-split') || el.closest('.mb-src,.bk,.mb-pg')) return;
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'), wi = document.createElement('span'), a = (++i) * 2.399;
            w.className = 'w'; wi.className = 'wi'; wi.textContent = p;
            wi.style.setProperty('--i', i);
            wi.style.setProperty('--x', Math.round(Math.cos(a) * 110) + 'px');
            wi.style.setProperty('--y', Math.round(Math.sin(a) * 80 + 30) + 'px');
            wi.style.setProperty('--r', Math.round(Math.sin(a * 1.7) * 22) + 'deg');
            w.appendChild(wi); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !/^(BR|SVG|SCRIPT|STYLE)$/i.test(n.tagName)) walk(n);
      });
    })(el);
    el.classList.add('fx-split');
  }
  $$('h1, h2, .hero-s', main).forEach(split);

  // ----- 2. numbers count up from 0 -----
  var counters = [];
  function wrapNumber(el) {
    var done = false;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (done) return;
        if (n.nodeType === 3) {
          var m = /\d+/.exec(n.nodeValue);
          if (!m) return;
          done = true;
          var span = document.createElement('span'), txt = m[0];
          span.className = 'cnt'; span.dataset.to = txt;
          span.textContent = txt.length > 1 && txt[0] === '0' ? '0'.repeat(txt.length) : '0';
          var before = document.createTextNode(n.nodeValue.slice(0, m.index)), after = document.createTextNode(n.nodeValue.slice(m.index + txt.length));
          n.parentNode.insertBefore(before, n); n.parentNode.insertBefore(span, n); n.parentNode.insertBefore(after, n); n.parentNode.removeChild(n);
          counters.push(span);
        } else if (n.nodeType === 1 && !n.classList.contains('cnt')) walk(n);
      });
    })(el);
  }
  $$('.kick, .pc-t b, .pc-t small, .row-m, .regc-t b, .feat-m > span:first-child, .rcs-h p, .hero-by', main).forEach(function (el) { if (!el.closest('.mb-pg,.mb-src')) wrapNumber(el); });
  $$('h2 .wi', main).forEach(function (w) { if (/^\d+$/.test(w.textContent)) wrapNumber(w); });
  function count(span) {
    var to = parseInt(span.dataset.to, 10), pad = span.dataset.to.length > 1 && span.dataset.to[0] === '0' ? span.dataset.to.length : 0, t0 = performance.now(), dur = 1500 + Math.min(1200, to * 12);
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p), v = Math.round(to * e);
      span.textContent = pad ? String(v).padStart(pad, '0') : String(v);
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  // ----- 3. blocks glide in -----
  var FX = ['.kick', '.lead', '.hero-b', '.hero-by', '.tlink', '.rule', '.feat-c', '.mb', '.mb-ctl', '.row', '.pc', '.regc', '.rc', '.xc', '.plate', '.story > div > p', '.news-w > div, .news-f', '.mock2-t > p, .mock2-t .btn, .acc-row, .th-stage, .mock2-g, .mp-chips, .tl-line, .tl-s', '.fridge-t > div > *, .fridge-t form', '.ticks .tick', '.foot-w > *', '.hl-list li', '.jump a', '.tagnote', '.pg-h .lead', '.cz-w > *', '.rcs-h', '.doc > *', '.r-g > *', '.fbar'];
  var LITE = '.rc, .xc, .plate, .row, .jump a, .tick';
  var groups = new Map();
  $$(FX.join(','), main).forEach(function (el) {
    if (el.closest('.mb-pg,.mb-src,.bk,.cm') || el.classList.contains('fx')) return;
    el.classList.add('fx');
    if (el.matches(LITE)) el.classList.add('fx-lite');
    if (el.matches('.story img, .story > div')) el.dataset.fx = el.tagName === 'IMG' ? 'left' : 'right';
    if (el.matches('.feat-c, .mb, .mock2-t .btn, .acc-row, .th-stage, .mock2-g')) el.dataset.fx = 'zoom';
    var p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
    el.style.setProperty('--d', Math.min(n, 8) * 90 + 'ms');
  });
  $$('.story img', main).forEach(function (el) { el.classList.add('fx'); el.dataset.fx = 'left'; });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in'); io.unobserve(el);
      if (el.classList.contains('cnt') && !el.dataset.done) { el.dataset.done = 1; count(el); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.fx, .fx-split', main).forEach(function (el) { io.observe(el); });
  counters.forEach(function (c) { io.observe(c); });

  // ----- 4. photos drift with the scroll -----
  var par = [];
  function reg(sel, scale, k) {
    $$(sel, main).forEach(function (img) {
      if (img.closest('.mb-pg,.mb-src,.bk')) return;
      par.push({ el: img, p: img.parentElement, s: scale, k: k || .1 });
      img.dataset.par = '1';
      img.style.setProperty('--ps', scale);
    });
  }
  reg('.hero > img', 1.22, .22); reg('.feat-c img', 1.14, .08); reg('.pc img', 1.16, .06); reg('.regc img', 1.16, .06);
  reg('.mock > img', 1.18, .12); reg('.cs-hi img', 1.12, .06); reg('.band-p img', 1.12, .1); reg('.cz-b img', 1.1, .05);
  var free = $$('.story img', main).map(function (img) { img.classList.add('bob'); return img; });
  var ticking = false;
  var lastY = scrollY;
  function tick() {
    ticking = false;
    var vh = innerHeight;
    if (Math.abs(scrollY - lastY) > vh * .8) {
      // a big jump (End key, anchor link): reveal everything that is now above the fold so nothing stays hidden
      $$('.fx:not(.in), .fx-split:not(.in), .cnt', main).forEach(function (el) {
        if (el.classList.contains('cnt') ? el.dataset.done : el.classList.contains('in')) return;
        if (el.getBoundingClientRect().bottom < vh * .1) { el.classList.add('in'); io.unobserve(el); if (el.classList.contains('cnt')) { el.dataset.done = 1; count(el); } }
      });
    }
    lastY = scrollY;
    par.forEach(function (o) {
      var r = o.p.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) return;
      var c = r.top + r.height / 2 - vh / 2, m = (o.s - 1) / 2 * r.height * .9, y = Math.max(-m, Math.min(m, -c * o.k));
      o.el.style.translate = '0 ' + y.toFixed(1) + 'px';
    });
    free.forEach(function (img) {
      var r = img.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) return;
      var c = r.top + r.height / 2 - vh / 2;
      img.style.setProperty('--py', Math.max(-26, Math.min(26, -c * .05)).toFixed(1) + 'px');
    });
    var h = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    var hero = document.querySelector('.hero-t');
    if (hero && scrollY < vh) { hero.style.translate = '0 ' + (scrollY * -.12).toFixed(1) + 'px'; hero.style.opacity = Math.max(0, 1 - scrollY / (vh * .9)).toFixed(2); }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  // ----- floating photos: only the ones on screen animate (the hero photo is left out) -----
  var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('flo-vis', e.isIntersecting); }); }, { rootMargin: '120px' });
  $$('.pc, .regc, .feat-c, .rc, .xc, .plate, .cz-b, .story img, .mock2-g img', main).forEach(function (el) {
    if (el.closest('.mb-pg,.mb-src,.bk,.hero')) return;
    el.classList.add('flo');
    el.style.setProperty('--fd', (-Math.random() * 8).toFixed(2) + 's');
    el.style.setProperty('--fdur', (6 + Math.random() * 3.5).toFixed(2) + 's');
    fio.observe(el);
  });
  var sun = document.createElement('div'); sun.className = 'fx-sun'; sun.setAttribute('aria-hidden', 'true'); document.body.appendChild(sun);

  // ----- 5. progress line, cursor glow, card tilt -----
  var bar = document.createElement('div'); bar.className = 'fx-bar'; document.body.appendChild(bar);
  if (!coarse) {
    var glow = document.createElement('div'); glow.className = 'fx-glow'; document.body.appendChild(glow);
    var gx = 0, gy = 0, gr = 0;
    window.addEventListener('pointermove', function (e) {
      gx = e.clientX; gy = e.clientY;
      if (!gr) gr = requestAnimationFrame(function () { gr = 0; glow.style.transform = 'translate3d(' + (gx - 220) + 'px,' + (gy - 220) + 'px,0)'; glow.style.opacity = 1; });
      var card = e.target.closest ? e.target.closest('.pc, .regc, .cs-tall') : null;
      if (card) {
        var b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 3.5).toFixed(2) + 'deg) rotateY(' + (x * 4.5).toFixed(2) + 'deg) translateZ(0)';
      }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest ? e.target.closest('.pc, .regc, .cs-tall') : null;
      if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
    });
  }
  // ----- hero: drifting spice dust that follows the mouse a little -----
  (function () {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    if (!ctx) return;
    cv.className = 'hero-dust'; cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, hero.querySelector('.hero-t'));
    var COLORS = ['255,196,90', '242,150,40', '226,70,38', '255,226,150', '214,122,32'];
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), P = [], mx = 0, my = 0, tx = 0, ty = 0, running = false, last = 0, lastVar = 0;
    function make() {
      var d = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, d: d, r: 1 + d * d * 5, vy: -(.012 + Math.random() * .03) * (.5 + d), sw: Math.random() * 6.28, sp: .4 + Math.random() * .8, c: COLORS[(Math.random() * COLORS.length) | 0], a: .3 + Math.random() * .5 };
    }
    function size() {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var n = W < 700 ? 34 : 70; P = []; for (var i = 0; i < n; i++) P.push(make());
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(48, t - last || 16); last = t;
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      if (Math.abs(mx - lastVar) > .01) { lastVar = mx; hero.style.setProperty('--mx', (mx * 1.8).toFixed(2)); hero.style.setProperty('--my', (my * 1.2).toFixed(2)); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.y += p.vy * dt; p.x += Math.sin(t * .0004 * p.sp + p.sw) * .22;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        var x = p.x + mx * p.d * 46, y = p.y + my * p.d * 28, g = ctx.createRadialGradient(x, y, 0, x, y, p.r * (p.r > 3 ? 3.2 : 2.2));
        g.addColorStop(0, 'rgba(' + p.c + ',' + p.a + ')'); g.addColorStop(1, 'rgba(' + p.c + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * (p.r > 3 ? 3.2 : 2.2), 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    size();
    var rz = 0; window.addEventListener('resize', function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(size); });
    hero.addEventListener('pointermove', function (e) { var b = hero.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * 2; ty = ((e.clientY - b.top) / b.height - .5) * 2; }, { passive: true });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; });
    new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; }, { threshold: 0 }).observe(hero);
  })();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  tick();
})();

// Live steam rising from the bowl on the home hero.
(function () {
  var cv = document.querySelector('.hx-steam');
  if (!cv) return;
  var g = cv.getContext('2d'), W = 800, H = 446, N = 34, S = 192;
  cv.width = W; cv.height = H;
  function noise(seed) {
    var o = document.createElement('canvas'); o.width = o.height = S;
    var c = o.getContext('2d');
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 70; i++) {
      var a = rnd() * 6.283, d = Math.sqrt(rnd()) * S * .3, r = S * (.05 + rnd() * .13);
      var x = S / 2 + Math.cos(a) * d * .7, y = S / 2 + Math.sin(a) * d;
      var gr = c.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(222,214,206,' + (.05 + rnd() * .1) + ')');
      gr.addColorStop(1, 'rgba(222,214,206,0)');
      c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return o;
  }
  var tex = [noise(11), noise(97), noise(433), noise(1201)];
  function draw(t) {
    g.clearRect(0, 0, W, H);
    for (var i = 0; i < N; i++) {
      var k = (t / (7 + (i % 5)) + i * .618) % 1;
      var side = ((i * .381) % 1) - .5;
      var x = W * .5 + side * W * (.2 + k * .16) + Math.sin(k * 5 + i) * W * .03 * k;
      var y = H * .74 - k * H * .52;
      var size = W * (.09 + k * .19);
      g.save();
      g.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.05)) * (1 - k * .35) * .3;
      g.translate(x, y);
      g.rotate(i + k * (i % 2 ? 1.3 : -1.3));
      g.drawImage(tex[i % 4], -size / 2, -size * .65, size, size * 1.3);
      g.restore();
    }
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(3); return; }
  var seen = true, last = 0;
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || now - last < 32) return;
    last = now;
    draw(now / 1000);
  }
  draw(3);
  requestAnimationFrame(frame);
})();

// Continents: carousel whose side cards turn inwards.
(function () {
  var box = document.getElementById('cf');
  if (!box) return;
  var stage = box.querySelector('.cf-s'), cards = [].slice.call(box.querySelectorAll('.cf-c')), n = cards.length;
  var pos = 0, hold = false, down = null, moved = 0;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place() {
    var w = cards[0].offsetWidth;
    cards.forEach(function (c, i) {
      var o = ((i - pos) % n + n) % n;
      if (o > n / 2) o -= n;
      var d = Math.abs(o);
      c.style.transform = 'translate3d(' + (o * w * 1.17) + 'px,0,' + (-100 * d) + 'px) rotateY(' + (-40 * o) + 'deg)';
      c.style.opacity = d > 2.3 ? 0 : 1;
      c.style.zIndex = 10 - Math.round(d);
      c.style.pointerEvents = d > 2.3 ? 'none' : '';
      c.tabIndex = d < .5 ? 0 : -1;
    });
  }
  function go(d) { pos = Math.round(pos) + d; place(); }
  [].slice.call(box.querySelectorAll('.cf-n button')).forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.d); }); });
  stage.addEventListener('pointerdown', function (e) { down = { x: e.clientX, p: pos }; moved = 0; });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - down.x;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { box.classList.add('drag'); pos = down.p - dx / cards[0].offsetWidth; place(); }
  }, { passive: true });
  function up() { if (!down) return; down = null; box.classList.remove('drag'); pos = Math.round(pos); place(); }
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  cards.forEach(function (c, i) {
    c.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); return; }
      var o = ((i - pos) % n + n) % n;
      if (o > n / 2) o -= n;
      if (o) { e.preventDefault(); go(o); }
    });
  });
  box.addEventListener('pointerenter', function () { hold = true; });
  box.addEventListener('pointerleave', function () { hold = false; });
  box.addEventListener('focusin', function () { hold = true; });
  box.addEventListener('focusout', function () { hold = false; });
  window.addEventListener('resize', place);
  place();
  if (!still) setInterval(function () { if (!hold && !down && !document.hidden) go(1); }, 2800);
})();

// Photo columns drift in opposite directions while the page scrolls.
(function () {
  var wall = document.getElementById('px');
  if (!wall || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cols = [].slice.call(wall.querySelectorAll('.px-c')), busy = false;
  function draw() {
    busy = false;
    var r = wall.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    cols.forEach(function (c, i) {
      var room = Math.max(0, c.offsetHeight - r.height);
      c.style.transform = 'translate3d(0,' + (-room * (i % 2 ? 1 - p : p)) + 'px,0)';
    });
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  draw();
})();
