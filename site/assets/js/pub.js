(() => {
  const API = 'https://ia.mintaservices.com/api/demandes';
  const WHATSAPP = '22377295259';
  const form = document.querySelector('.p-form[data-offre]');
  const params = new URLSearchParams(location.search);
  const source = ['utm_source', 'utm_campaign', 'utm_content'].map((k) => params.get(k)).filter(Boolean).join(' / ') || (params.get('fbclid') ? 'facebook' : document.referrer ? new URL(document.referrer).hostname : 'direct');
  const fcfa = (n) => `${Number(n).toLocaleString('fr-FR')} FCFA`;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const wa = (texte) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texte)}`;

  document.querySelectorAll('video[data-pub]').forEach((v) => v.addEventListener('loadeddata', () => v.closest('.p-media')?.classList.add('has-video'), { once: true }));

  const sticky = document.querySelector('.p-sticky');
  if (sticky && form && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => sticky.classList.toggle('is-hidden', e.isIntersecting), { threshold: 0.1 }).observe(form);
  }
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const offre = data.offre || form.dataset.offre;
    const erreur = form.querySelector('.p-err');
    erreur.textContent = '';
    const bouton = form.querySelector('button[type="submit"]');
    bouton.disabled = true;
    bouton.textContent = 'Envoi…';
    const libelleChoisi = form.querySelector(`input[name="offre"][value="${offre}"]`)?.dataset.libelle || form.dataset.libelle;
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, offre, source }) });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error || 'Envoi impossible pour le moment.');
      window.mintaPixel?.('Lead', { content_name: offre, currency: 'XOF', value: r.montant || 0 });
      const message = `Bonjour Minta Services, je viens de faire la demande ${r.reference} (${r.libelle}). Mon nom : ${data.nom}.${r.montant ? ' Voici la capture de mon paiement.' : ''}`;
      const ok = el('div', { className: 'p-ok' },
        el('h2', { textContent: 'Demande bien reçue !' }),
        el('p', { className: 'p-note', textContent: `Gardez votre référence. Nous vous écrivons sur WhatsApp au ${data.whatsapp}.` }),
        el('p', { className: 'p-ref', textContent: r.reference }));
      if (r.montant && r.paiement?.moyens?.length) {
        ok.append(
          el('p', { innerHTML: `Pour réserver votre place, payez <strong>${fcfa(r.montant)}</strong> sur l'un de ces numéros, au nom de ${r.paiement.nom}, avec la référence <strong>${r.reference}</strong> :` }),
          el('ul', { className: 'p-moyens' }, ...r.paiement.moyens.map((m) => el('li', {}, el('span', { textContent: m.nom }), el('strong', { textContent: m.valeur })))),
          el('p', { className: 'p-note', textContent: 'Nous ne demandons jamais votre code secret. Votre place est confirmée quand le paiement est vérifié.' }));
      }
      ok.append(el('a', { className: 'p-btn', href: wa(message), target: '_blank', rel: 'noopener', textContent: r.montant ? 'Envoyer la capture du paiement sur WhatsApp' : 'Nous écrire sur WhatsApp' }));
      form.replaceChildren(ok);
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      erreur.replaceChildren(document.createTextNode(`${err.message} `), el('a', { href: wa([`Bonjour Minta Services, je souhaite : ${libelleChoisi}.`, `Nom : ${data.nom || ''}`, `WhatsApp : ${data.whatsapp || ''}`, data.ville && `Ville : ${data.ville}`, data.note && `Précisions : ${data.note}`].filter(Boolean).join('\n')), target: '_blank', rel: 'noopener', textContent: 'Envoyer la demande sur WhatsApp' }));
      bouton.disabled = false;
      bouton.textContent = form.dataset.bouton;
    }
  });
})();
