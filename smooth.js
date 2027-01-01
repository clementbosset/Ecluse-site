/* Défilement adouci (13/12) : la molette et le pavé tactile glissent vers leur cible au lieu de sauter.
   Coupé si le système demande moins d'animations ; liens internes (#…) suivis en douceur aussi.
   Crans (01/01) : dans le parcours « Fonctionnement », un geste mène à l'étape suivante ou précédente. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var current = scrollY, target = scrollY, running = false, ease = 0.11, image = 0;
  function limit() { return Math.max(0, document.documentElement.scrollHeight - innerHeight); }
  function borne(y) { return Math.max(0, Math.min(limit(), y)); }
  function step() {
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.5) { current = target; running = false; }
    scrollTo(0, current);
    if (running) image = requestAnimationFrame(step);
  }
  function go(y) {
    if (glisse) { cancelAnimationFrame(image); glisse = running = false; }
    if (!running) current = scrollY;
    target = borne(y);
    if (!running) { running = true; image = requestAnimationFrame(step); }
  }

  /* --- Crans --- */
  var BARRE = 68, glisse = false, pris = false, repos = null, elan = 0, retour = 0, dernier = 0, suite = 0, passe = [], sens = 0, arrivee = 0;
  // Positions où chaque étape est centrée face à l'animation ; vide sur téléphone, où l'animation ne reste pas en place.
  function crans() {
    var f = document.querySelector('.fil .fixe');
    if (!f || getComputedStyle(f).display === 'none') return [];
    return [].map.call(document.querySelectorAll('.fil .etape'), function (e) {
      var r = e.getBoundingClientRect();
      return Math.round(borne(r.top + scrollY + r.height / 2 - (BARRE + innerHeight) / 2));
    });
  }
  function versCran(y) {
    cancelAnimationFrame(image); clearTimeout(retour);
    var de = scrollY, t0 = performance.now(), duree = Math.min(900, 420 + Math.abs(y - de) * .45);
    target = y; running = glisse = true; repos = y; elan = 0;
    (function avance(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / duree)), a = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
      current = de + (y - de) * a; scrollTo(0, current);
      if (k < 1) image = requestAnimationFrame(avance);
      else { running = glisse = false; arrivee = performance.now(); }
    })(t0);
  }
  function prend(y, s) { pris = true; sens = s; suite = 0; versCran(y); }
  // Après un cran, l'inertie du geste est absorbée : il faut un nouveau geste (pause, relance, demi-tour) ou une molette qui continue.
  function nouveauGeste(d, maintenant, pause) {
    if (glisse) return false;
    if (pause > 140 || (d > 0 ? 1 : -1) !== sens) return true;
    var a = Math.abs(d), avant = passe.length > 5 ? passe[passe.length - 6] : passe[0] || a;
    if (a > avant * 1.7 + 8 && maintenant - arrivee > 60) return true;
    if (a >= 4 && a >= avant * .97) suite += a; else suite = 0;
    return suite > 260;
  }
  function cranter(d) {
    var ys = crans(); if (ys.length < 2) return false;
    var maintenant = performance.now(), pause = maintenant - dernier, a = Math.abs(d), s = d > 0 ? 1 : -1;
    dernier = maintenant;
    if (pris) {
      var libre = nouveauGeste(d, maintenant, pause);
      if (pause > 140) passe = [];
      passe.push(a); if (passe.length > 12) passe.shift();
      if (!libre) return true;
      pris = false; passe = []; elan = 0;
    }
    var haut = ys[0], bas = ys[ys.length - 1], ici = running ? target : scrollY, aimant = innerHeight * .16;
    // Arrivée dans le parcours : on s'arrête sur la première étape (ou la dernière en remontant).
    if (s > 0 && ici < haut - 2) { if (ici + d > haut - aimant) { prend(haut, s); return true; } repos = null; return false; }
    if (s < 0 && ici > bas + 2) { if (ici + d < bas + aimant) { prend(bas, s); return true; } repos = null; return false; }
    if (ici < haut - 2 || ici > bas + 2) { repos = null; return false; }
    // Dans le parcours : la page résiste un peu, puis part à l'étape voisine.
    var base = repos !== null && Math.abs(repos - ici) < 60 ? repos : ici, suivant = null;
    for (var i = 0; i < ys.length; i++) {
      if (s > 0 && ys[i] > base + 5) { suivant = ys[i]; break; }
      if (s < 0 && ys[i] < base - 5) suivant = ys[i];
    }
    if (suivant === null) { repos = null; elan = 0; return false; }
    if (elan * s < 0) elan = 0;
    elan += d; repos = base; clearTimeout(retour);
    if (Math.abs(elan) > 36) { prend(suivant, s); return true; }
    go(base + elan * .6);
    retour = setTimeout(function () { elan = 0; if (repos !== null) go(repos); }, 170);
    return true;
  }

  addEventListener('wheel', function (e) {
    // Zoom (pincement, Ctrl) et défilement horizontal : laissés au navigateur.
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    if (!d || cranter(d)) return;
    clearTimeout(retour);
    go((running ? target : scrollY) + d);
  }, { passive: false });
  // Dans le parcours, les flèches, Espace et Page suivent aussi les étapes.
  addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    var s = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0;
    if (!s || (e.target.closest && e.target.closest('input,textarea,select,video,[contenteditable]')) || (e.key === ' ' && e.target.closest && e.target.closest('a,button,summary'))) return;
    var ys = crans(), ici = glisse ? target : scrollY;
    if (ys.length < 2 || ici < ys[0] - 2 || ici > ys[ys.length - 1] + 2) return;
    var v = s > 0 ? ys.filter(function (y) { return y > ici + 5; })[0] : ys.filter(function (y) { return y < ici - 5; }).pop();
    if (v === undefined) return;
    e.preventDefault(); if (!e.repeat || !glisse) versCran(v);
  });
  // Clavier, barre de défilement, recherche : la position réelle reprend la main.
  addEventListener('scroll', function () { if (!running) current = target = scrollY; }, { passive: true });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!el) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    var ys = el.querySelector('.fil') ? crans() : [];
    go(ys.length ? ys[0] : el.getBoundingClientRect().top + scrollY);
  });
  window.ecluseCrans = { positions: crans, va: versCran };
})();
