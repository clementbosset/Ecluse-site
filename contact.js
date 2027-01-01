/* Page Contact : le message part vers notre relais (serveur/contact), qui l'envoie à contact@ecluseapp.com.
   Sans JavaScript, le formulaire ouvre l'application Mail. Si l'envoi échoue, le texte écrit reste en place. */
(function () {
  var f = document.getElementById('contact'), retour = document.getElementById('retour'), b = f.querySelector('button');
  function dire(ton, texte) { retour.dataset.ton = ton; retour.textContent = texte; }
  f.noValidate = true;
  f.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (b.disabled) return;
    var mail = f.mail.value.trim(), message = f.message.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { dire('non', f.dataset.mail); f.mail.focus(); return; }
    if (!message) { dire('non', f.dataset.vide); f.message.focus(); return; }
    b.disabled = true; dire('', f.dataset.envoi);
    try {
      var r = await fetch('https://ecluse-contact.ancient-dream-a19e.workers.dev', { method: 'POST', body: JSON.stringify({ mail: mail, message: message, piege: f.piege.value, l: document.documentElement.lang }), signal: AbortSignal.timeout(20000) });
      if (r.status !== 204) throw 0;
      f.hidden = true; dire('fin', f.dataset.merci.replace('@', mail));
      retour.tabIndex = -1; retour.focus();
    } catch (err) { b.disabled = false; dire('non', f.dataset.echec); }
  });
})();
