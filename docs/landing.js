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
  var rack = function () {
    var at = track.scrollLeft / step();
    shots.forEach(function (s, i) {
      if (reduce.matches) return;
      var d = clamp(i - at, -3, 3), a = Math.min(1, Math.abs(d));
      s.firstElementChild.style.transform =
        'translate3d(' + (-Math.sign(d) * a * 6).toFixed(2) + '%,0,' + (-a * 130 - Math.abs(d) * 40).toFixed(1) + 'px) rotateY(' + (-clamp(d, -1, 1) * 46).toFixed(2) + 'deg)';
      s.lastElementChild.style.opacity = (1 - a * 0.85).toFixed(2);
    });
    dirs[0].disabled = at < 0.1;
    dirs[1].disabled = at > shots.length - 1.1;
  };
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

  var pointer = { x: 0, y: 0, sx: 0, sy: 0 };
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
  var fan = $('[data-fan]'), tiles = $$('[data-lift]');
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

  var drawHero = function (p, t) {
    var w = window.innerWidth, h = window.innerHeight, big = wide.matches;
    var fly = smooth(span(p, 0.06, 0.68)), intro = 1 - Math.pow(1 - clamp(t / 1.8, 0, 1), 3);
    var focal = Math.max(w * 0.8, h) * 1.25;
    var markPx = big ? Math.min(w * 0.46, h * 0.9) : h < 700 ? Math.min(w * 0.6, h * 0.27) : Math.min(w * 0.82, h * 0.38);
    var d0 = (focal * MARK_W) / markPx;
    var dist = mix(d0, -0.9, Math.pow(fly, 0.8));
    dist += (1 - intro) * d0 * 0.7;
    var aim = smooth(span(fly, 0, 0.55));
    if (mark) {
      gl.style.visibility = dist < -0.7 ? 'hidden' : 'visible';
      if (dist >= -0.7) mark.draw({
        time: t,
        x: mix(big ? w * 0.745 : w * 0.5, w / 2, aim),
        y: mix(big ? h * 0.46 : h < 700 ? h * 0.225 : h * 0.265, big ? h * 0.5 : h * 0.62, aim),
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

  var fanP = $$('.phone3d', fan);
  var drawFan = function () {
    var r = fan.getBoundingClientRect(), v = window.innerHeight;
    var k = smooth(glide('fan', span(v - r.top, v * 0.15, v * 0.95), dt)), tilt = mix(38, 0, k), s = wide.matches ? 74 : 56;
    fanP[0].style.transform = 'translate3d(' + (-s * k).toFixed(1) + '%,' + mix(20, 6, k).toFixed(1) + '%,' + mix(-60, -170, k).toFixed(0) + 'px) rotateX(' + tilt.toFixed(1) + 'deg) rotateY(' + (26 * k).toFixed(1) + 'deg)';
    fanP[1].style.transform = 'translate3d(0,' + mix(16, 0, k).toFixed(1) + '%,40px) rotateX(' + tilt.toFixed(1) + 'deg) rotateY(' + (pointer.sx * 8).toFixed(1) + 'deg)';
    fanP[2].style.transform = 'translate3d(' + (s * k).toFixed(1) + '%,' + mix(20, 6, k).toFixed(1) + '%,' + mix(-60, -170, k).toFixed(0) + 'px) rotateX(' + tilt.toFixed(1) + 'deg) rotateY(' + (-26 * k).toFixed(1) + 'deg)';
  };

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
    if (near(look, 0.2)) drawLook(glide('look', pinned(look), dt));
    if (near(fan, 0.1)) drawFan();
    tiles.forEach(function (el, i) {
      if (!near(el)) return;
      var r = el.getBoundingClientRect(), v = window.innerHeight;
      el.style.setProperty('--lift', smooth(glide('t' + i, span(v - r.top, v * 0.10, v * 0.62), dt)).toFixed(3));
    });
    if (near(word.parentNode)) {
      var up = smooth(glide('word', span(window.innerHeight - word.getBoundingClientRect().top, 0, word.offsetHeight), dt));
      word.children[0].style.transform = 'translate3d(0,' + ((1 - up) * 60).toFixed(2) + '%,0)';
      word.children[1].style.transform = 'translate3d(0,' + ((1 - up) * 90).toFixed(2) + '%,0)';
    }
    if (near(ctaGl, 0.3)) {
      if (!ctaTried) { ctaTried = true; ctaMark = window.OGMark ? window.OGMark(ctaGl) : null; if (!ctaMark) ctaGl.style.display = 'none'; }
      if (ctaMark && near(ctaGl)) {
        var w = ctaMark.width(), h = ctaMark.height(), r = ctaGl.getBoundingClientRect();
        var k = smooth(span(window.innerHeight - r.top, 0, window.innerHeight * 0.8)), f = 1400;
        ctaMark.draw({ time: t, x: w / 2, y: h * 0.52, focal: f, cam: [-0.17, 0.42, (f * MARK_W) / Math.min(w * 0.92, h * 1.02)],
          turn: [(1 - k) * -3 + Math.sin(t * 0.5) * 0.25 + pointer.sx * 0.4, 0.04 + pointer.sy * 0.15], tools: 1, snip: snipAt(t), light: lightAt(t), fade: k });
      }
    }
  };
  requestAnimationFrame(frame);
  var refit = function () { if (mark) mark.size(); if (ctaMark) ctaMark.size(); };
  window.addEventListener('resize', refit);
  window.addEventListener('load', refit);
})();
