/* Défilement adouci (13/12) : la molette et le pavé tactile glissent vers leur cible au lieu de sauter.
   Coupé si le système demande moins d'animations ; liens internes (#…) suivis en douceur aussi. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var current = scrollY, target = scrollY, running = false, ease = 0.11;
  function limit() { return Math.max(0, document.documentElement.scrollHeight - innerHeight); }
  function step() {
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.5) { current = target; running = false; }
    scrollTo(0, current);
    if (running) requestAnimationFrame(step);
  }
  function go(y) {
    if (!running) current = scrollY;
    target = Math.max(0, Math.min(limit(), y));
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  addEventListener('wheel', function (e) {
    // Zoom (pincement, Ctrl) et défilement horizontal : laissés au navigateur.
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    go((running ? target : scrollY) + d);
  }, { passive: false });
  // Clavier, barre de défilement, recherche : la position réelle reprend la main.
  addEventListener('scroll', function () { if (!running) current = target = scrollY; }, { passive: true });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!el) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    go(el.getBoundingClientRect().top + scrollY);
  });
})();
