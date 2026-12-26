// OGSTYLE landing. Everything that moves is tied to the scroll position.
// First-party, no dependencies; writes transform and opacity only.
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 900px)');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var span = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  // ---- Menu: the capsule glides to the section you are in ----
  var tabs = $('.tabs'), lamp = $('.tabs__lamp'), links = $$('.tab', tabs), lit;
  var places = ['how', 'customers', 'owners', 'screens', 'faq', 'get'].map(function (id) { return document.getElementById(id); });
  var dayBox = $('[data-look]');
  var place = function () {
    var d = dayBox.getBoundingClientRect();
    root.classList.toggle('on-day', dayBox.classList.contains('is-day') && d.top < window.innerHeight * 0.9 && d.bottom > window.innerHeight * 0.9);
    var id = 'top', y = window.innerHeight * 0.45;
    places.forEach(function (el) { if (el.getBoundingClientRect().top < y) id = el.id; });
    // On a phone "How it works" has no tab of its own: it belongs to Home.
    var is = function (want) { return links.filter(function (a) { return a.hash === '#' + want && a.offsetWidth; })[0]; };
    var a = is(id) || (id === 'how' ? is('top') : undefined);
    if (a === lit) return;
    lit = a;
    links.forEach(function (l) {
      l.classList.toggle('is-on', l === a);
      if (l === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    aim();
  };
  var aim = function () {
    lamp.style.opacity = lit ? 1 : 0;
    if (!lit) return;
    var first = !lamp.style.width;
    lamp.style.width = lit.offsetWidth + 'px';
    lamp.style.transform = 'translate3d(' + lit.offsetLeft + 'px,0,0)';
    if (first) requestAnimationFrame(function () { lamp.classList.add('is-set'); });
  };
  var placeTick = 0;
  window.addEventListener('scroll', function () {
    if (!placeTick) placeTick = requestAnimationFrame(function () { placeTick = 0; place(); });
  }, { passive: true });
  window.addEventListener('resize', function () { lit = null; place(); });
  window.addEventListener('load', aim);
  place();

  // ---- Questions: one topic at a time, one answer open at a time ----
  var picks = $$('[data-faq]'), groups = $$('.faq__group');
  var pick = function (key) {
    picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.faq === key)); });
    groups.forEach(function (g) { g.hidden = g.id !== 'faq-' + key; });
  };
  picks.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.faq); }); });
  groups.forEach(function (g) {
    var all = $$('.qa', g);
    all[0].open = true;
    all.forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; }); });
    });
  });
  pick('pay');

  // ---- Gallery: a scroll strip that turns like a rack ----
  var track = $('#screens-track'), shots = $$('.shot', track), dirs = $$('.round');
  var step = function () { return shots[1].offsetLeft - shots[0].offsetLeft; };
  var pointer = null; // set up below, once motion is on
  var ticks = $$('[data-shot]'), flow = $('[data-flow]'), sayFor = $('[data-for]', flow), sayTitle = $('[data-title]', flow), sayLine = $('[data-line]', flow), front = -1, rackT = 0;
  var rack = function () {
    var at = track.scrollLeft / step(), now = clamp(Math.round(at), 0, shots.length - 1), w = shots[0].offsetWidth;
    if (!reduce.matches) shots.forEach(function (s, i) {
      var d = i - at, far = Math.abs(d), a = Math.min(1, far), k = smooth(a), out = Math.max(0, far - 1), side = d < 0 ? -1 : 1;
      if (far > 4.5) { s.style.visibility = 'hidden'; return; }
      s.style.visibility = '';
      s.style.zIndex = 20 - Math.round(far * 2);
      s.firstElementChild.style.transform =
        'translate3d(' + (-side * w * (a * 0.02 + out * 0.36)).toFixed(1) + 'px,' + ((1 - k) * Math.sin(rackT * 1.1) * 5).toFixed(1) + 'px,' + ((1 - k) * 40 - k * 190 - out * 90).toFixed(1) + 'px) rotateY(' +
        (-side * k * 50 + (1 - k) * (pointer ? pointer.sx * 12 : 0)).toFixed(2) + 'deg) rotateX(' + ((1 - k) * (pointer ? -pointer.sy * 6 : 0)).toFixed(2) + 'deg)';
      s.style.setProperty('--dim', (k * 0.34 + Math.min(1, out / 2.6) * 0.5).toFixed(3));
    });
    if (now !== front) {
      front = now;
      shots.forEach(function (s, i) { s.classList.toggle('is-on', i === now); });
      ticks.forEach(function (b, i) { b.classList.toggle('is-on', i === now); b.setAttribute('aria-pressed', String(i === now)); });
      sayFor.textContent = now < 6 ? 'For customers' : 'For shop owners';
      sayTitle.textContent = shots[now].lastElementChild.textContent;
      sayLine.textContent = shots[now].dataset.say;
    }
    dirs[0].disabled = at < 0.1;
    dirs[1].disabled = at > shots.length - 1.1;
  };
  var goShot = function (i) { track.scrollTo({ left: i * step(), behavior: reduce.matches ? 'auto' : 'smooth' }); };
  ticks.forEach(function (b, i) { b.addEventListener('click', function () { goShot(i); }); });
  shots.forEach(function (s, i) { s.addEventListener('click', function () { goShot(i); }); });
  dirs.forEach(function (b) {
    b.addEventListener('click', function () {
      track.scrollTo({ left: Math.round(track.scrollLeft / step() + Number(b.dataset.dir)) * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
    });
  });
  var rackTick = 0;
  track.addEventListener('scroll', function () {
    if (!rackTick) rackTick = requestAnimationFrame(function () { rackTick = 0; rack(); });
  }, { passive: true });
  track.scrollLeft = step() * 2;
  rack();
  window.addEventListener('resize', rack);

  if (reduce.matches) return;

  // ---- From here on: motion ----
  root.classList.add('move');
  track.scrollLeft = step() * 2;

  // Solid bodies for the phones: a stack of thin slices between front and back.
  var DEPTH = 13, SLICES = 7;
  $$('.phone3d').forEach(function (p) {
    p.style.setProperty('--half', DEPTH / 2 + 'px');
    for (var i = 0; i < SLICES; i++) {
      var e = document.createElement('span');
      e.className = 'phone3d__edge';
      e.setAttribute('aria-hidden', 'true');
      e.style.transform = 'translateZ(' + (-DEPTH / 2 + 0.3 + ((DEPTH - 0.6) * i) / (SLICES - 1)).toFixed(2) + 'px)';
      p.insertBefore(e, p.firstChild);
    }
  });

  pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  var hero = $('[data-hero]'), heroPhone = $('.hero__phone'), heroP3 = $('.phone3d', hero);
  var copy = $('.hero__copy'), arrive = $('.hero__arrive'), cue = $('.hero__cue');
  var gl = $('.hero__gl'), mark = window.OGMark ? window.OGMark(gl) : null;
  if (!mark) { gl.style.display = 'none'; hero.classList.add('no-gl'); $('.hero__still').style.display = 'block'; }
  var story = $('[data-story]'), storyP = $('.phone3d', story), steps = $$('.step', story), pics = $$('.phone3d__front img', story), halo = $('.halo');
  var look = $('[data-look]'), lookP = $('.phone3d', look), lookBtns = $$('[data-look-set]');
  var word = $('[data-word]');
  var dayS = $('[data-day]'), dayP = $('.phone3d', dayS), dayStage = $('.story__stage', dayS), daySteps = $$('.step', dayS), dayPics = $$('.phone3d__front img', dayS), dayNow = $$('.now', dayS);
  var sun = $('.sun'), moon = $('.sun i + i'), arc = $('.arc');
  var tiles = $$('[data-lift]').filter(function (el) { return !el.closest('[data-wheel]'); });
  var till = $('[data-till]');
  var wheel = $('[data-wheel]'), wheelStage = $('.wheel__stage', wheel), wheelBox = $('.bento', wheel), rides = $$('.tile', wheel), turns = $$('[data-turn]', wheel), rail = $('.wheel__rail', wheel), pole = $('.pole', wheel), stripes = $('.pole__glass i', wheel);
  var cta = $('.cta'), ctaGl = $('.cta__gl'), ctaMark = null, ctaTried = false;

  // Eased copies of each section's scroll progress, so a wheel click glides.
  var ease = {};
  var glide = function (key, to, dt) {
    if (ease[key] === undefined) ease[key] = to;
    ease[key] += (to - ease[key]) * (1 - Math.exp(-dt * 9));
    if (Math.abs(to - ease[key]) < 0.0002) ease[key] = to;
    return ease[key];
  };
  var pinned = function (el) {
    var r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
  };
  var near = function (el, pad) {
    var r = el.getBoundingClientRect(), h = window.innerHeight * (pad || 0);
    return r.bottom > -h && r.top < window.innerHeight + h;
  };

  var snipAt = function (t) { // two quick snips every six seconds
    var k = t % 6;
    return 0.10 + (k < 0.9 ? 0.16 * Math.abs(Math.sin((k / 0.9) * Math.PI * 2)) : 0);
  };
  var lightAt = function (t) { return -2.2 + ((t % 7) / 7) * 5.2; };

  // The O's centre in the mark, and the widest the mark gets.
  var RING = [-1.025, -0.15], MARK_W = 4.15;

  // On a wide screen the mark takes the room the headline leaves it.
  var room = null, title = $('.hero__title');
  var measure = function () {
    var r = document.createRange(), right = 0;
    $$('span', title).forEach(function (s) { r.selectNodeContents(s); right = Math.max(right, r.getBoundingClientRect().width); });
    room = title.getBoundingClientRect().left + right + 36;
  };
  window.addEventListener('resize', function () { room = null; });
  if (document.fonts) document.fonts.ready.then(function () { room = null; });

  var drawHero = function (p, t) {
    if (room === null) measure();
    var w = window.innerWidth, h = window.innerHeight, big = wide.matches;
    var fly = smooth(span(p, 0.06, 0.68)), intro = 1 - Math.pow(1 - clamp(t / 1.8, 0, 1), 3);
    var focal = Math.max(w * 0.8, h) * 1.25;
    var free = w - room - 28, markPx = big ? Math.min(w * 0.46, h * 0.9, free) : h < 700 ? Math.min(w * 0.6, h * 0.27) : Math.min(w * 0.82, h * (w < 600 ? 0.38 : 0.46));
    var d0 = (focal * MARK_W) / markPx;
    var dist = mix(d0, -0.9, Math.pow(fly, 0.8));
    dist += (1 - intro) * d0 * 0.7;
    var aim = smooth(span(fly, 0, 0.55));
    if (mark) {
      gl.style.visibility = dist < -0.7 ? 'hidden' : 'visible';
      if (dist >= -0.7) mark.draw({
        time: t,
        x: mix(big ? Math.max(w * 0.745, room + markPx / 2) : w * 0.5, w / 2, aim),
        y: mix(big ? h * 0.46 : h < 700 ? h * 0.225 : h * (w < 600 ? 0.265 : 0.33), big ? h * 0.5 : h * 0.62, aim),
        focal: focal,
        cam: [mix(-0.17, RING[0], aim), mix(0.42, RING[1], aim), dist],
        turn: [
          (Math.sin(t * 0.5) * 0.24 + pointer.sx * 0.35 + (1 - intro) * 2.6) * (1 - aim),
          (Math.sin(t * 0.37) * 0.05 + pointer.sy * 0.14 + 0.03) * (1 - aim)
        ],
        tools: 1 - smooth(span(fly, 0.16, 0.42)),
        snip: snipAt(t), light: lightAt(t),
        fade: 1 - span(-dist, 0.2, 0.7)
      });
    }
    // The phone waits behind the O and comes forward as the camera goes through.
    var back = 2.1, s = back / (Math.max(dist, 0) + back);
    var turn = smooth(span(p, 0.14, 0.62));
    heroPhone.style.opacity = span(fly, 0.18, 0.34).toFixed(3);
    heroPhone.style.visibility = fly < 0.17 ? 'hidden' : 'visible';
    heroP3.style.transform = 'scale(' + s.toFixed(4) + ') rotateY(' + mix(-215, -14 + pointer.sx * 10, turn).toFixed(2) + 'deg) rotateX(' + mix(10, 4 - pointer.sy * 6, turn).toFixed(2) + 'deg)';
    heroP3.style.setProperty('--shine', mix(-60, 60, span(p, 0.7, 1)).toFixed(1));
    var out = span(p, 0.02, 0.20);
    copy.style.opacity = (1 - out).toFixed(3);
    copy.style.transform = 'translate3d(0,' + (-out * 90).toFixed(1) + 'px,0)';
    copy.style.visibility = out >= 1 ? 'hidden' : 'visible';
    cue.style.opacity = (1 - span(p, 0, 0.06)).toFixed(2);
    var inn = smooth(span(p, 0.66, 0.84));
    arrive.style.opacity = inn.toFixed(3);
    arrive.style.transform = 'translate3d(0,' + ((1 - inn) * 60).toFixed(1) + 'px,0)';
  };

  var on = -1;
  var drawStory = function (p) {
    // Three screens; between them the phone makes one full turn and changes while its back shows.
    var a = smooth(span(p, 0.22, 0.44)), b = smooth(span(p, 0.58, 0.80)), turns = a + b;
    var now = turns < 0.5 ? 0 : turns < 1.5 ? 1 : 2;
    if (now !== on) {
      on = now;
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === now); });
      pics.forEach(function (s, i) { s.classList.toggle('is-on', i === now); });
    }
    var mid = Math.sin((turns % 1) * Math.PI);
    storyP.style.transform = 'translate3d(0,' + (-mid * 18).toFixed(1) + 'px,' + (-mid * 160).toFixed(1) + 'px) rotateY(' + (turns * 360 - 18 + p * 30 + pointer.sx * 8).toFixed(2) + 'deg) rotateX(' + (5 - pointer.sy * 5).toFixed(2) + 'deg)';
    storyP.style.setProperty('--shine', mix(-60, 60, (p * 3) % 1).toFixed(1));
    halo.style.transform = 'scale(' + (1 + mid * 0.25).toFixed(3) + ')';
  };

  var day = -1;
  var drawLook = function (p) {
    var k = smooth(span(p, 0.30, 0.62));
    lookP.style.transform = 'rotateY(' + (k * 180 - 16 + p * 24 + pointer.sx * 8).toFixed(2) + 'deg) rotateX(' + (4 - pointer.sy * 5).toFixed(2) + 'deg) translateZ(' + (-Math.sin(k * Math.PI) * 140).toFixed(1) + 'px)';
    look.style.setProperty('--day', k.toFixed(3));
    var d = k > 0.5 ? 1 : 0;
    if (d !== day) {
      day = d;
      look.classList.toggle('is-day', !!d);
      place();
      lookBtns.forEach(function (b, i) { b.classList.toggle('is-on', i === d); b.setAttribute('aria-pressed', String(i === d)); });
    }
  };
  lookBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var top = look.getBoundingClientRect().top + window.scrollY, len = look.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + len * (i ? 0.72 : 0.18), behavior: 'smooth' });
    });
  });

  // Customers: the cards ride a helix round a barber pole. One stops in front at each step.
  var LAST = rides.length - 1, ride = -1, STRIPE = 99 / Math.cos(42 * Math.PI / 180);
  var drawWheel = function (p, t) {
    var q = clamp(p * 1.08 - 0.04, 0, 1) * LAST, i = Math.floor(q), f = i + smooth(span(q - i, 0.24, 0.76)), big = wide.matches;
    var sh = wheelStage.offsetHeight, sw = wheelStage.offsetWidth, fit = Math.min(1.08, sh / (big ? 610 : 486));
    var R = big ? Math.min(330, sw * 0.52) : 215, drop = big ? 128 : 46;
    wheelBox.style.transform = 'scale(' + fit.toFixed(3) + ') rotateX(' + (-3 - pointer.sy * 3).toFixed(2) + 'deg) rotateY(' + (pointer.sx * 7).toFixed(2) + 'deg)';
    var tall = Math.round((sh - (big ? 40 : 24)) / fit * 1.14);
    if (pole._h !== tall) { pole._h = tall; pole.style.setProperty('--ph', tall + 'px'); }
    pole.style.transform = 'translate3d(0,0,' + -R + 'px)';
    stripes.style.transform = 'translate3d(0,' + ((f * 210 + t * 16) % STRIPE).toFixed(1) + 'px,0)';
    rides.forEach(function (el, n) {
      var d = n - f, a = d * 1.02, far = Math.abs(d);
      if (far > 2.6) { if (el._far !== true) { el._far = true; el.style.visibility = 'hidden'; } return; }
      if (el._far !== false) { el._far = false; el.style.visibility = 'visible'; }
      el.style.transform = 'translate3d(' + (Math.sin(a) * (big ? R : 330)).toFixed(1) + 'px,' + (d * drop).toFixed(1) + 'px,' + ((Math.cos(a) - 1) * R).toFixed(1) + 'px) rotateY(' + (a * 34).toFixed(2) + 'deg) rotateZ(' + (clamp(d, -1, 1) * -4).toFixed(2) + 'deg)';
      el.style.opacity = (1 - span(far, 1, 2.2)).toFixed(3);
      el.style.setProperty('--dim', (smooth(span(far, 0.15, 1)) * 0.66).toFixed(3));
      el.style.setProperty('--lift', (1 - smooth(span(far, 0.05, 0.9)) * 0.8).toFixed(3));
    });
    rail.style.setProperty('--at', (f / LAST).toFixed(3));
    var now = Math.round(f);
    if (now !== ride) { ride = now; turns.forEach(function (b, n) { b.classList.toggle('is-on', n === now); b.setAttribute('aria-pressed', String(n === now)); }); }
  };
  turns.forEach(function (b, n) {
    b.addEventListener('click', function () {
      var top = wheel.getBoundingClientRect().top + window.scrollY, len = wheel.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + len * (n / LAST + 0.04) / 1.08, behavior: 'smooth' });
    });
  });

  // A day at the shop: the sun climbs, crosses behind the phone and sets as a pearl moon.
  var hour = -1;
  var drawDay = function (p) {
    var a = smooth(span(p, 0.24, 0.42)), b = smooth(span(p, 0.60, 0.78)), turns = a + b;
    var now = turns < 0.5 ? 0 : turns < 1.5 ? 1 : 2;
    if (now !== hour) {
      hour = now;
      [daySteps, dayPics, dayNow].forEach(function (set) { set.forEach(function (s, i) { s.classList.toggle('is-on', i === now); }); });
    }
    var mid = Math.sin((turns % 1) * Math.PI);
    dayP.style.transform = 'translate3d(0,' + (-mid * 18).toFixed(1) + 'px,' + (-mid * 150).toFixed(1) + 'px) rotateY(' + (-turns * 360 + 16 - p * 26 + pointer.sx * 8).toFixed(2) + 'deg) rotateX(' + (5 - pointer.sy * 5).toFixed(2) + 'deg)';
    dayP.style.setProperty('--shine', mix(-60, 60, p).toFixed(1));
    var ph = dayP.offsetWidth, R = Math.min(dayStage.offsetWidth * 0.47, ph * 1.12), th = Math.PI * (1 - mix(0.04, 0.96, p)), cy = ph * (wide.matches ? 0.1 : -0.15), H = R * 1.05;
    if (arc._r !== R) { arc._r = R; arc.style.width = 2 * R + 'px'; arc.style.height = 2 * H + 'px'; arc.style.marginLeft = -R + 'px'; arc.style.marginTop = (cy - H) + 'px'; }
    sun.style.transform = 'translate3d(' + (Math.cos(th) * R).toFixed(1) + 'px,' + (cy - Math.sin(th) * H).toFixed(1) + 'px,0) scale(' + (0.8 + 0.3 * Math.sin(th)).toFixed(3) + ')';
    moon.style.opacity = smooth(span(p, 0.62, 0.8)).toFixed(3);
  };

  // Headings rise word by word as they come up the screen.
  var words = [];
  $$('main h2').forEach(function (h) {
    if (h.closest('.hero')) return;
    var n = 0;
    var cut = function (el) {
      Array.prototype.slice.call(el.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { cut(c); return; }
        var f = document.createDocumentFragment();
        c.nodeValue.split(/(\s+)/).forEach(function (t) {
          if (!t.trim()) { if (t) f.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = t; s._n = n++; f.appendChild(s);
        });
        el.replaceChild(f, c);
      });
    };
    cut(h);
    words.push({ h: h, w: $$('.w', h), k: 'h' + words.length, last: '' });
  });
  var rise = function (o) {
    if (!near(o.h, 0.1)) return;
    var v = window.innerHeight, k = glide(o.k, span(v - o.h.getBoundingClientRect().top, 0, v * 0.42), dt), id = k.toFixed(3);
    if (id === o.last) return;
    o.last = id;
    o.w.forEach(function (s) {
      var q = 1 - Math.pow(1 - span(k, s._n * 0.07, s._n * 0.07 + 0.5), 3);
      s.style.transform = 'translate3d(0,' + ((1 - q) * 70).toFixed(1) + '%,0) rotate(' + ((1 - q) * 7).toFixed(2) + 'deg)';
      s.style.opacity = q.toFixed(3);
    });
  };

  // The pointer's light runs along a card's edge, and the card leans to it.
  if (window.matchMedia('(hover: hover)').matches) $$('.tile, .tools li, .way, .money, .qa').forEach(function (el) {
    el.classList.add('lit');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.style.setProperty('--rx', (x * 2 - 1).toFixed(3)); el.style.setProperty('--ry', (y * 2 - 1).toFixed(3));
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); });
  });

  var dt = 0.016, prev = 0, start = 0;
  var frame = function (ms) {
    requestAnimationFrame(frame);
    if (document.hidden) { prev = ms; return; }
    if (!start) start = ms;
    dt = Math.min(0.05, (ms - prev) / 1000 || 0.016);
    prev = ms;
    var t = (ms - start) / 1000;
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 5));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 5));
    if (near(hero)) drawHero(glide('hero', pinned(hero), dt), t);
    if (near(story, 0.2)) drawStory(glide('story', pinned(story), dt));
    if (near(wheel, 0.2)) drawWheel(glide('wheel', pinned(wheel), dt), t);
    if (near(till)) till.style.setProperty('--print', smooth(glide('till', span(window.innerHeight - till.getBoundingClientRect().top, window.innerHeight * 0.12, window.innerHeight * 0.62), dt)).toFixed(3));
    if (near(look, 0.2)) drawLook(glide('look', pinned(look), dt));
    if (near(dayS, 0.2)) drawDay(glide('day', pinned(dayS), dt));
    if (near(flow)) { rackT = t; rack(); }
    words.forEach(rise);
    tiles.forEach(function (el, i) {
      if (!near(el)) return;
      var r = el.getBoundingClientRect(), v = window.innerHeight;
      var way = el.classList.contains('way'), late = Number(el.dataset.lift || 0) * (wide.matches ? 0.07 : 0) * (way ? 0.4 : 1);
      var up = smooth(glide('t' + i, span(v - (el.classList.contains('tile') ? r.top : el.offsetTop + el.offsetParent.getBoundingClientRect().top), v * (0.05 + late), v * ((way ? 0.32 : 0.5) + late)), dt)).toFixed(3);
      if (el._up !== up) { el._up = up; el.style.setProperty('--lift', up); }
    });
    if (near(word.parentNode)) {
      var up = smooth(glide('word', span(window.innerHeight - word.getBoundingClientRect().top, 0, word.offsetHeight), dt));
      word.children[0].style.transform = 'translate3d(0,' + ((1 - up) * 60).toFixed(2) + '%,0)';
      word.children[1].style.transform = 'translate3d(0,' + ((1 - up) * 90).toFixed(2) + '%,0)';
    }
    if (near(ctaGl, 0.3)) {
      if (!ctaTried) { ctaTried = true; ctaMark = window.OGMark ? window.OGMark(ctaGl, { sharp: true }) : null; if (!ctaMark) ctaGl.style.display = 'none'; }
      if (ctaMark && near(ctaGl)) {
        var w = ctaMark.width(), h = ctaMark.height(), r = ctaGl.getBoundingClientRect();
        var k = smooth(span(window.innerHeight - r.top, 0, window.innerHeight * 0.8)), f = 1400;
        ctaMark.draw({ time: t, x: w / 2, y: h * 0.485, focal: f, cam: [-0.17, 0.42, (f * MARK_W) / Math.min(w * 0.92, h * 1.06)],
          turn: [(1 - k) * -3 + Math.sin(t * 0.5) * 0.25 + pointer.sx * 0.4, 0.04 + pointer.sy * 0.15], tools: 1, snip: snipAt(t), light: lightAt(t), fade: k });
      }
    }
  };
  requestAnimationFrame(frame);
  var refit = function () { if (mark) mark.size(); if (ctaMark) ctaMark.size(); };
  window.addEventListener('resize', refit);
  window.addEventListener('load', refit);
})();
