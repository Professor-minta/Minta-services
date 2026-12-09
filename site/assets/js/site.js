(() => {
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  if (menu && nav) {
    const close = () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  const year = document.getElementById('annee');
  if (year) year.textContent = String(new Date().getFullYear());

  document.querySelectorAll('[data-youtube]').forEach((block) => {
    const id = (block.dataset.youtube || '').trim();
    if (!/^[\w-]{11}$/.test(id)) { block.hidden = true; return; }
    const frame = block.querySelector('.video-frame, .video-thumb');
    if (!frame) return;
    frame.href = `https://www.youtube.com/watch?v=${id}`;
    frame.addEventListener('click', (event) => {
      event.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = 'Vidéo Minta Services';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      frame.replaceChildren(iframe);
    }, { once: true });
  });
})();

(() => {
  const diapo = document.querySelector('.diapo');
  if (!diapo) return;
  const slides = [...diapo.querySelectorAll('.diapo-slide')];
  const points = diapo.querySelector('.diapo-points');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actuel = 0;
  let minuteur = 0;
  const boutons = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Image ${i + 1} sur ${slides.length}`);
    b.onclick = () => { montrer(i); relancer(); };
    points.append(b);
    return b;
  });
  const charger = (k) => { const img = slides[(k + slides.length) % slides.length].querySelector('img[data-src]'); if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
  function montrer(i) {
    actuel = (i + slides.length) % slides.length;
    charger(actuel);
    charger(actuel + 1);
    slides.forEach((s, k) => { s.classList.toggle('is-on', k === actuel); s.setAttribute('aria-hidden', String(k !== actuel)); });
    boutons.forEach((b, k) => b.setAttribute('aria-selected', String(k === actuel)));
  }
  function relancer() {
    clearInterval(minuteur);
    if (!calme) minuteur = setInterval(() => montrer(actuel + 1), 4000);
  }
  diapo.addEventListener('mouseenter', () => clearInterval(minuteur));
  diapo.addEventListener('mouseleave', relancer);
  diapo.addEventListener('focusin', () => clearInterval(minuteur));
  diapo.addEventListener('focusout', relancer);
  let debut = null;
  diapo.addEventListener('touchstart', (e) => { debut = e.touches[0].clientX; }, { passive: true });
  diapo.addEventListener('touchend', (e) => {
    if (debut === null) return;
    const ecart = e.changedTouches[0].clientX - debut;
    debut = null;
    if (Math.abs(ecart) > 40) { montrer(actuel + (ecart < 0 ? 1 : -1)); relancer(); }
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(minuteur) : relancer()));
  montrer(0);
  relancer();
})();

(() => {
  const top = document.querySelector('.top');
  if (top) {
    const onScroll = () => top.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const cibles = [...document.querySelectorAll('.head, .une-carte, .videos-head, .service, .offre, .brand-card, .boucle li, .diapo, .short, .feature-video, .video-card, .founder-in > *, .faq-in > h2, .faq-list details, .contact-item, .aff-text, .aff-calc, .offres-note, .presentation-actions, .ent-page section > .wrap > *')];
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groupes = new Map();
  for (const el of cibles) {
    if (el.closest('.hero')) continue;
    const parent = el.parentElement;
    const rang = groupes.get(parent) || 0;
    groupes.set(parent, rang + 1);
    el.style.setProperty('--d', `${Math.min(rang, 5) * 0.08}s`);
    el.classList.add('reveal');
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();

(() => {
  const calc = document.querySelector('.aff-calc');
  if (!calc) return;
  const fcfa = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ')} FCFA`;
  const filleuls = calc.querySelector('#calc-filleuls');
  const achat = calc.querySelector('#calc-achat');
  const mois = calc.querySelector('#calc-mois');
  const an = calc.querySelector('#calc-an');
  const maj = () => {
    const parMois = Number(filleuls.value) * Number(achat.value) * 0.15;
    calc.querySelector('#calc-filleuls-v').textContent = filleuls.value;
    calc.querySelector('#calc-achat-v').textContent = fcfa(achat.value);
    mois.textContent = fcfa(parMois);
    an.textContent = fcfa(parMois * 12);
    for (const input of [filleuls, achat]) input.style.background = `linear-gradient(90deg, #f2b43c ${((input.value - input.min) / (input.max - input.min)) * 100}%, transparent 0)`;
  };
  filleuls.addEventListener('input', maj);
  achat.addEventListener('input', maj);
  maj();
})();

document.addEventListener('mande-ia:catalogue', (event) => {
  const catalogue = event.detail || {};
  const fcfa = (n) => `${Number(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ')}`;
  for (const [cle, offre] of Object.entries(catalogue)) {
    const cible = document.querySelector(`[data-prix="${cle}"]`);
    const periode = cible?.dataset.periode;
    const prix = [...(offre.extensions || []), ...(offre.formules || []).filter((f) => !periode || f.periode === periode)].map((o) => Number(o.prix)).filter((n) => n > 0);
    if (cible && prix.length && cle !== 'hebergement') cible.textContent = `${fcfa(Math.min(...prix))} FCFA`;
  }
  for (const cle of ['email', 'hebergement', 'vps']) {
    const liste = document.querySelector(`[data-liste="${cle}"]`);
    const formules = catalogue[cle]?.formules;
    if (!liste || !formules?.length) continue;
    liste.replaceChildren(...formules.map((f) => { const li = document.createElement('li'); const nom = document.createElement('span'); const montant = document.createElement('b'); nom.textContent = String(f.nom || '').replace(/\s*\(.*\)$/, ''); montant.textContent = `${fcfa(f.prix)} / ${f.periode}`; li.append(nom, montant); return li; }));
  }
  const domaine = document.querySelector('[data-liste="domaine"]');
  if (domaine && catalogue.domaine?.extensions?.length) {
    const groupes = new Map();
    for (const e of catalogue.domaine.extensions) groupes.set(e.prix, [...(groupes.get(e.prix) || []), e.id]);
    domaine.replaceChildren(...[...groupes].map(([prix, ids]) => { const li = document.createElement('li'); const nom = document.createElement('span'); const montant = document.createElement('b'); nom.textContent = ids.join(', '); montant.textContent = fcfa(prix); li.append(nom, montant); return li; }));
  }
});

(() => {
  const bar = document.querySelector('.scroll-bar');
  if (bar) {
    const maj = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
    addEventListener('scroll', maj, { passive: true });
    maj();
  }
  const rail = document.querySelector('.une-rail');
  if (!rail) return;
  const pas = () => (rail.querySelector('.une-carte')?.offsetWidth || 300) + 18;
  document.querySelectorAll('[data-une]').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: pas() * Number(b.dataset.une) })));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pause = false;
  const zones = [rail, document.querySelector('.une-fleches')].filter(Boolean);
  zones.forEach((z) => {
    ['pointerenter', 'focusin', 'touchstart'].forEach((e) => z.addEventListener(e, () => { pause = true; }, { passive: true }));
    ['pointerleave', 'focusout'].forEach((e) => z.addEventListener(e, () => { pause = false; }));
  });
  setInterval(() => {
    if (pause || document.hidden) return;
    const fin = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    rail.scrollTo({ left: fin ? 0 : rail.scrollLeft + pas() });
  }, 5000);
})();
