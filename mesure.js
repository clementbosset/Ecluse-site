/* Visites : Cloudflare Web Analytics, sans cookie ni suivi des personnes. Seulement sur le site en ligne.
   Rien n'est chargé si le navigateur refuse le suivi, ou si la personne a refusé dans la page Confidentialité (choix gardé dans son navigateur). */
(function () {
  var CLE = 'sans-mesure', refus = false;
  try { refus = localStorage.getItem(CLE) === '1'; } catch (e) {}
  var b = document.getElementById('mesure');
  if (b) {
    var dit = function () { b.textContent = refus ? b.dataset.non : b.dataset.oui; };
    b.hidden = false;
    b.addEventListener('click', function () {
      refus = !refus;
      try { if (refus) localStorage.setItem(CLE, '1'); else localStorage.removeItem(CLE); } catch (e) {}
      dit();
    });
    dit();
  }
  if (refus || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || !/(^|\.)ecluseapp\.com$/.test(location.hostname)) return;
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = '{"token":"606b975f630145d594bbeb4d94ee8798"}';
  document.head.append(s);
})();
