document.querySelectorAll('[data-acces-developpeur]').forEach((forme) => {
  const erreur = forme.querySelector('.da-erreur');
  const champ = forme.querySelector('input');
  forme.noValidate = true;
  forme.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = champ.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { erreur.textContent = 'Entrez votre e-mail, par exemple nom@gmail.com.'; champ.focus(); return; }
    try { sessionStorage.setItem('dev-email', email); } catch {}
    location.href = forme.action;
  });
});
