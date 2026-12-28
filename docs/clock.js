// The footer's clock: the time in Tamil Nadu, told by the scissors. First-party, stores nothing.
(function () {
  'use strict';
  var box = document.querySelector('[data-clock]');
  if (!box) return;
  var hour = box.querySelector('.clock__h'), minute = box.querySelector('.clock__m'), second = box.querySelector('.clock__s'), bead = box.querySelector('.clock__bead');
  var text = document.querySelector('[data-now]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // India is UTC+5:30 all year. Counted from midnight and never wrapped, so no hand ever spins back.
  var india = Date.now() + 19800000, midnight = india - (india % 86400000);
  var turn = function (el, deg) { el.style.transform = 'rotate(' + deg.toFixed(2) + 'deg)'; };
  var show = function () {
    var s = Math.floor((Date.now() + 19800000 - midnight) / 1000), m = s / 60, h24 = Math.floor(m / 60) % 24, base = Math.floor((india - midnight) / 3600000) * 60;
    turn(hour, m / 2);
    turn(minute, (m - base) * 6);
    turn(bead, m / 4 + 180);
    if (still) second.style.display = 'none'; else turn(second, (s - base * 60) % 3600 * 6);
    bead.classList.toggle('is-moon', h24 < 6 || h24 >= 18);
    var now = (h24 % 12 || 12) + ':' + ('0' + (Math.floor(m) % 60)).slice(-2) + (h24 < 12 ? ' AM' : ' PM');
    text.textContent = document.documentElement.lang === 'ta' ? 'இப்போது ' + now + '. திறந்திருக்கிறோம்.' : "It's " + now + ". We're open.";
  };
  var timer = 0;
  var go = function () { if (!timer) { show(); timer = setInterval(show, 1000); } };
  var halt = function () { clearInterval(timer); timer = 0; };
  if (!('IntersectionObserver' in window)) { go(); return; }
  // Runs only while it is on screen; the scissors open to the time as it arrives.
  new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) go(); else halt(); }, { threshold: 0.2 }).observe(box);
})();
