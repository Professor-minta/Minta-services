(() => {
  const API = window.DEV_API ?? 'https://ia.mintaservices.com';
  const BASE = new URL('../', document.currentScript.src).href;
  const NIVEAUX = {
    apprend: ['J’apprends', 'Je suis sur le chemin, j’ai déjà commencé'],
    publie: ['J’ai déjà mis un site en ligne', 'Au moins un site ou une application publiés'],
    regulier: ['Je développe régulièrement', 'Pour des clients, une entreprise ou mes projets']
  };
  const TYPES = { reunion: 'Réunion', nouvelle: 'Nouvelle', lien: 'Lien à voir' };
  const $ = (id) => document.getElementById(id);
  const vue = $('vue');
  let etat = null;
  let tableau = null;
  let camera = null;

  const h = (balise, props = {}, ...enfants) => {
    const noeud = document.createElement(balise);
    for (const [cle, valeur] of Object.entries(props || {})) {
      if (valeur === undefined || valeur === null || valeur === false) continue;
      if (cle in noeud && cle !== 'list' && cle !== 'form') noeud[cle] = valeur; else noeud.setAttribute(cle, valeur);
    }
    noeud.append(...enfants.flat(3).filter((e) => e !== null && e !== undefined && e !== false && e !== ''));
    return noeud;
  };
  const fcfa = (n) => `${Number(n).toLocaleString('fr-FR').replace(/\s/g, ' ')} FCFA`;
  const date = (iso, options = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) => new Date(iso).toLocaleString('fr-FR', { timeZone: 'Africa/Bamako', ...options });
  const dateReunion = (quand) => date(`${quand}:00Z`, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const initiales = (nom) => String(nom).split(/\s+/).slice(0, 2).map((m) => m[0] || '').join('').toUpperCase();
  const externe = (href, texte, className) => h('a', { href, target: '_blank', rel: 'noopener', className }, texte);
  const whatsapp = (texte) => `https://wa.me/${etat?.whatsapp || '22377295259'}?text=${encodeURIComponent(texte)}`;
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  let minuterie;
  function avis(texte, mal = false) {
    const boite = $('avis');
    boite.textContent = texte; boite.className = mal ? 'avis mal' : 'avis'; boite.hidden = false;
    clearTimeout(minuterie); minuterie = setTimeout(() => { boite.hidden = true; }, 4500);
  }
  async function api(chemin, corps) {
    let reponse;
    try { reponse = await fetch(API + chemin, { credentials: 'include', method: corps ? 'POST' : 'GET', ...(corps && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) }) }); }
    catch { throw new Error('Connexion impossible. Vérifiez votre internet, puis réessayez.'); }
    const donnees = await reponse.json().catch(() => ({}));
    if (reponse.ok) return donnees;
    throw Object.assign(new Error(donnees.error || (reponse.status === 429 ? 'Trop de demandes. Patientez quelques minutes.' : 'Le serveur ne répond pas. Réessayez dans un instant.')), { statut: reponse.status, code: donnees.code });
  }
  const champ = (texte, controle, aide) => h('label', { className: 'champ' }, texte, controle, aide && h('small', {}, aide));
  function formulaire(enfants, envoyer, props = {}) {
    const erreur = h('p', { className: 'erreur', role: 'alert' });
    const f = h('form', { noValidate: true, ...props }, enfants, erreur);
    const bouton = f.querySelector('button[type=submit]');
    erreur.after(bouton.closest('.rang') || bouton);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      erreur.textContent = ''; bouton.disabled = true;
      try { await envoyer(new FormData(f), f); } catch (x) { erreur.replaceChildren(x.message, ...(x.suite ? [' ', x.suite] : [])); }
      bouton.disabled = false;
    });
    return f;
  }
  const envoi = (texte, classe = 'fort') => h('button', { type: 'submit', className: classe }, texte);
  function confirmer(bouton, question, action) {
    let pret = false;
    const texte = bouton.textContent;
    bouton.addEventListener('click', async () => {
      if (!pret) { pret = true; bouton.textContent = question; setTimeout(() => { pret = false; bouton.textContent = texte; }, 4000); return; }
      await agir(bouton, action);
    });
    return bouton;
  }
  async function agir(bouton, action) {
    bouton.disabled = true;
    try { await action(); } catch (e) { avis(e.message, true); if ([401, 402, 403].includes(e.statut) && etat?.etape === 'ouvert') return demarrer(); }
    bouton.disabled = false;
  }
  const bouton = (texte, classe, action) => { const b = h('button', { type: 'button', className: classe }, texte); b.addEventListener('click', () => agir(b, action)); return b; };

  /* Entrée : compte, profil, paiement */
  function presentation() {
    return h('div', { className: 'accroche' },
      h('h1', {}, 'On construit nos propres outils, ensemble.'),
      h('p', {}, 'Le Developer Dashboard réunit ceux qui font déjà des sites web, ou qui sont sur ce chemin. On choisit un outil, on se partage les tâches et on le met en ligne.'),
      etat.groupe?.membres >= 5 && h('p', { className: 'groupe' }, h('i', { className: 'point ici' }), ` ${pluriel(etat.groupe.membres, 'membre')}, ${etat.groupe.enLigne} en ligne maintenant`),
      allerInscription(),
      h('ul', { className: 'dedans' }, [
        ['Des projets réels', 'Mande-IA, Data-Collections, les sites de Minta Services et vos propres idées.'],
        ['Une carte développeur', 'Votre numéro et votre QR code, à présenter à l’entrée de nos réunions.'],
        ['Les annonces de Minta Services', 'Les réunions, les liens et les nouveautés, au même endroit.']
      ].map(([t, d]) => h('li', {}, h('strong', {}, t), h('span', { className: 'doux' }, d)))),
      lienLivre(),
      h('img', { className: 'grande-photo', src: `${BASE}images/photos/issa-minta-formation.webp`, srcset: `${BASE}images/photos/issa-minta-formation-720.webp 720w, ${BASE}images/photos/issa-minta-formation.webp 1080w`, sizes: '(min-width: 960px) 560px, 92vw', alt: 'Issa Minta devant l’écran de Minta Academy', width: 1080, height: 607, loading: 'lazy' }));
  }
  const lienLivre = () => h('section', { className: 'bloc livre-lien' },
    h('img', { src: `${BASE}images/livre/couverture.webp`, alt: '', width: 640, height: 906, loading: 'lazy' }),
    h('div', {}, h('h2', {}, 'Le livre d’architecture'), h('p', {}, 'Construire sa plateforme web et son assistant IA, du nom de domaine au premier paiement. 27 chapitres en PDF, avec l’exemple de Minta Services.'), h('a', { href: '../livre/', className: 'btn bleu' }, etat.proprietaire ? 'Gérer la vente du livre' : 'Voir le livre')));
  function allerInscription() { const b = h('button', { type: 'button', className: 'fort aller' }, 'Aller à mon inscription'); b.addEventListener('click', () => $('inscription').scrollIntoView({ block: 'start' })); return b; }
  function etapes(position) {
    return h('ol', { className: 'etapes' }, ['Compte', 'Profil', 'Paiement'].map((t, i) => h('li', { className: i < position ? 'fait' : i === position ? 'ici' : '', 'aria-current': i === position ? 'step' : null }, t)));
  }
  function entree(position, titre, ...contenu) {
    $('cadre').classList.remove('ouvert'); $('menu').hidden = true; $('tete').hidden = false;
    vue.replaceChildren(h('div', { className: 'entree' }, presentation(), h('section', { className: 'panneau', id: 'inscription' }, position === null ? null : etapes(position), h('h2', {}, titre), ...contenu)));
  }

  function ecranCompte(mode = 'creer', emailConnu = '') {
    const creer = mode === 'creer';
    const admin = mode === 'admin';
    const email = h('input', { type: 'email', name: 'email', autocomplete: 'email', required: true, value: emailConnu });
    const lienMode = (texte, cible) => { const b = h('button', { type: 'button', className: 'lien' }, texte); b.addEventListener('click', () => { ecranCompte(cible, email.value); $('inscription').querySelector('input').focus(); }); return b; };
    if (mode === 'oubli') {
      return entree(0, 'Mot de passe oublié', formulaire([champ('E-mail de votre compte', email), envoi('Recevoir le lien')], async (d, f) => {
        const r = await api('/api/auth/oubli', { email: d.get('email') });
        f.replaceWith(h('p', {}, r.message, ' Choisissez votre nouveau mot de passe, puis revenez sur cette page.'));
      }), lienMode('Revenir à la connexion', 'connexion'));
    }
    entree(admin ? null : 0, creer ? 'Créer mon compte' : admin ? 'Entrée administrateur' : 'Me connecter',
      h('p', { className: 'doux' }, creer ? `Le droit d’entrée est de ${fcfa(etat.prix)}, une seule fois. L’espace s’ouvre seulement après le paiement confirmé.` : admin ? 'Réservé au Professeur Minta. Entrez avec l’e-mail et le mot de passe de votre compte Mande-IA.' : 'Le même compte sert pour Mande-IA et pour le Developer Dashboard.'),
      formulaire([
        creer && champ('Nom complet', h('input', { name: 'nom', autocomplete: 'name', required: true })),
        champ('E-mail', email),
        creer && champ('Téléphone', h('input', { type: 'tel', name: 'telephone', autocomplete: 'tel', required: true, placeholder: '+223 70 00 00 00' })),
        champ('Mot de passe', h('input', { type: 'password', name: 'motdepasse', autocomplete: creer ? 'new-password' : 'current-password', required: true }), creer && '8 caractères au minimum'),
        envoi(creer ? 'Créer mon compte' : admin ? 'Entrer' : 'Me connecter')
      ], async (d) => {
        const telephone = String(d.get('telephone') || '');
        if (creer && telephone.replace(/\D/g, '').length < 8) throw new Error('Entrez votre numéro de téléphone.');
        try { await api('/api/auth', { action: creer ? 'register' : 'login', name: d.get('nom'), email: d.get('email'), phone: telephone, password: d.get('motdepasse'), espace: 'developers' }); }
        catch (e) {
          if (e.code === 'existe') e.suite = lienMode('Me connecter', 'connexion');
          if (/Google/.test(e.message)) { e.message = 'Ce compte utilise Google. Connectez-vous d’abord dans Mande-IA avec Google, puis rechargez cette page.'; e.suite = externe('https://ia.mintaservices.com/app', 'Ouvrir Mande-IA'); }
          throw e;
        }
        await demarrer();
        if (admin && !etat.proprietaire) { history.replaceState(null, '', location.pathname); avis('Ce compte n’est pas administrateur.', true); }
      }),
      h('div', { className: 'rang' }, creer ? lienMode('J’ai déjà un compte', 'connexion') : [!admin && lienMode('Créer un compte', 'creer'), lienMode('Mot de passe oublié', 'oubli')]));
  }

  function formulaireProfil(texteBouton, apres) {
    const p = etat.profil || {};
    const suggestion = String(etat.compte?.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').replace(/^[^a-z0-9]+/, '').slice(0, 20);
    return formulaire([
      h('div', { className: 'deux' },
        champ('Nom complet', h('input', { name: 'nom', autocomplete: 'name', value: p.nom || etat.compte?.nom || '' })),
        champ('Nom d’utilisateur', h('input', { name: 'pseudo', autocomplete: 'off', autocapitalize: 'none', maxLength: 20, value: p.pseudo || suggestion })),
        champ('Téléphone', h('input', { type: 'tel', name: 'whatsapp', autocomplete: 'tel', value: p.whatsapp || etat.compte?.whatsapp || '' })),
        champ('Ville', h('input', { name: 'ville', autocomplete: 'address-level2', value: p.ville || '' }))),
      h('fieldset', {}, h('legend', {}, 'Où en êtes-vous ?'), Object.entries(NIVEAUX).map(([id, [t, d]]) => h('label', { className: 'choix' }, h('input', { type: 'radio', name: 'niveau', value: id, checked: p.niveau === id }), h('span', {}, h('b', {}, t), h('br'), h('span', { className: 'doux petit' }, d))))),
      h('fieldset', {}, h('legend', {}, 'Ce que vous connaissez déjà'), h('div', { className: 'puces' }, etat.competences.map((c) => h('label', { className: 'choix' }, h('input', { type: 'checkbox', name: 'competences', value: c, checked: p.competences?.includes(c) }), c)))),
      champ('Un site ou un GitHub à montrer', h('input', { name: 'lien', inputMode: 'url', autocapitalize: 'none', placeholder: 'github.com/votre-nom', value: p.lien || '' }), 'Facultatif'),
      envoi(texteBouton)
    ], async (d) => {
      await api('/api/developers/profil', { nom: d.get('nom'), pseudo: d.get('pseudo'), whatsapp: d.get('whatsapp'), ville: d.get('ville'), niveau: d.get('niveau'), competences: d.getAll('competences'), lien: d.get('lien') });
      await apres();
    });
  }

  function ecranPaiement() {
    const zone = h('div', { className: 'bloc-paiement' });
    const verifier = bouton('J’ai payé, vérifier mon accès', '', async () => {
      const ref = etat.paiement?.reference;
      if (ref && etat.paiement.status === 'pending') await api('/api/paiement/verifier', { reference: ref }).catch(() => {});
      await demarrer();
      if (etat.etape === 'paiement') avis('Paiement pas encore confirmé. Vous recevrez un e-mail dès que votre accès est ouvert.');
    });
    const payer = bouton('Payer mon droit d’entrée', 'fort', async () => {
      let r;
      try { r = await api('/api/paiement/checkout', { plan: 'developpeur' }); }
      catch (e) {
        if (e.statut !== 503) throw e;
        zone.replaceChildren(h('p', {}, 'Demandez le numéro de paiement sur WhatsApp. Nous ouvrons votre accès dès la réception.'), externe(whatsapp(`Bonjour, je veux payer l’accès au Developer Dashboard (${fcfa(etat.prix)}). Mon compte : ${etat.compte.email}`), 'Écrire sur WhatsApp', 'btn wa'));
        return;
      }
      if (r.url) { location.href = r.url; return; }
      etat.paiement = { reference: r.manual.reference, status: 'pending' };
      zone.replaceChildren(instructions(r.manual), verifier);
    });
    zone.append(payer);
    if (etat.paiement?.status === 'pending') zone.append(verifier);
    entree(2, 'Régler le droit d’entrée',
      h('div', {}, h('p', { className: 'prix' }, fcfa(etat.prix)), h('p', { className: 'doux' }, 'Par personne, une seule fois')),
      h('p', {}, 'Ce montant confirme que vous êtes sérieux avec le projet. Sans paiement confirmé, le dashboard reste fermé.'),
      etat.paiement?.status === 'failed' && h('p', { className: 'erreur' }, `Le paiement ${etat.paiement.reference} n’a pas été confirmé. Recommencez, ou écrivez-nous sur WhatsApp.`),
      zone,
      h('p', { className: 'doux petit' }, `Connecté avec ${etat.compte.email}.`));
    zone.style.cssText = 'display:grid;gap:12px';
  }
  function instructions(m) {
    return h('div', { style: 'display:grid;gap:14px' },
      h('p', {}, `Envoyez ${fcfa(m.amount)} au nom de `, h('b', {}, m.nom), ', puis envoyez la capture sur WhatsApp avec votre référence.'),
      h('div', { className: 'moyens' },
        m.moyens.map((x) => h('div', {}, h('span', {}, x.nom), /^https:\/\//i.test(x.valeur) ? externe(x.valeur, 'Payer avec ce lien') : h('b', {}, x.valeur))),
        h('div', {}, h('span', {}, 'Votre référence'), h('b', {}, m.reference))),
      externe(`https://wa.me/${m.whatsapp}?text=${encodeURIComponent(`Bonjour, j’ai payé ${fcfa(m.amount)} pour le Developer Dashboard. Référence : ${m.reference}. Compte : ${m.email}. Voici la capture.`)}`, 'Envoyer ma capture sur WhatsApp', 'btn wa'));
  }

  /* Dashboard */
  const page = (titre, sous, ...contenu) => h('div', { className: 'page' }, titre && h('div', { className: 'titre' }, h('h1', { tabIndex: -1 }, titre), sous && h('p', {}, sous)), ...contenu);
  const recharger = async () => { tableau = await api('/api/developers/tableau'); };
  const puis = (chemin, corps, message) => async () => { await api(chemin, corps); await recharger(); afficher(); if (message) avis(message); };
  const effacer = (type, id) => confirmer(h('button', { type: 'button', className: 'lien' }, 'Supprimer'), 'Toucher encore pour supprimer', puis('/api/developers/supprimer', { type, id }, 'Supprimé.'));
  const projetDe = (id) => tableau.projets.find((p) => p.id === id);

  const point = (m) => h('i', { className: `point${m.enLigne ? ' ici' : ''}`, 'data-membre': m.pseudo, title: m.enLigne ? 'En ligne' : 'Hors ligne' });
  const portrait = (m) => h('span', { className: 'photo-membre' }, m.fondateur ? h('img', { src: `${BASE}images/photos/issa-minta-portrait.webp`, alt: '', width: 44, height: 44 }) : h('span', { className: 'initiales', 'aria-hidden': 'true' }, initiales(m.nom)), point(m));
  const presents = () => tableau.membres.filter((m) => m.enLigne).length;
  const compte = () => `${pluriel(tableau.membres.length, 'membre')}, ${presents()} en ligne maintenant`;
  const connectes = () => [...tableau.membres].sort((a, b) => b.enLigne - a.enLigne);
  function ficheMembre(m) {
    const projets = m.projets.map((id) => projetDe(id)?.titre).filter(Boolean);
    return h('article', { className: 'bloc' },
      h('div', { className: 'rang' }, portrait(m), h('div', {}, h('h3', {}, m.nom), h('p', { className: 'doux petit' }, [m.pseudo && `@${m.pseudo}`, m.ville].filter(Boolean).join(', ')))),
      h('p', { className: 'petit' }, h('b', {}, m.fondateur ? 'Fondateur de Minta Services' : NIVEAUX[m.niveau]?.[0] || '')),
      m.competences.length > 0 && h('p', { className: 'doux petit' }, m.competences.join(', ')),
      projets.length > 0 && h('p', { className: 'petit' }, `Travaille sur ${projets.join(', ')}`),
      m.lien && h('p', { className: 'petit' }, externe(m.lien, 'Voir son travail')));
  }
  async function battement() {
    if (document.hidden || etat?.etape !== 'ouvert' || !tableau) return;
    try {
      const { membres, enLigne } = await api('/api/developers/presence');
      if (membres !== tableau.membres.length || (location.hash === '#discussion' && $('messages'))) { await recharger(); $('messages')?.replaceChildren(...[messages()].flat()); }
      for (const m of tableau.membres) m.enLigne = enLigne.includes(m.pseudo);
      for (const p of document.querySelectorAll('[data-membre]')) { const la = enLigne.includes(p.dataset.membre); p.classList.toggle('ici', la); p.title = la ? 'En ligne' : 'Hors ligne'; }
      for (const c of document.querySelectorAll('[data-compte]')) c.textContent = compte();
    } catch {}
  }
  function annonce(a) {
    return h('article', { className: `bloc${a.type === 'reunion' ? ' annonce-reunion' : ''}` },
      h('span', { className: `etiquette${a.type === 'reunion' ? ' reunion' : ''}` }, TYPES[a.type] || 'Nouvelle'),
      h('h3', {}, a.titre),
      a.quand && h('p', {}, h('b', {}, dateReunion(a.quand)), a.lieu ? `, ${a.lieu}` : ''),
      a.texte && h('p', { className: 'texte' }, a.texte),
      a.type === 'reunion' && h('p', { className: 'doux petit' }, 'Présentez le QR code de votre carte à l’entrée.'),
      (a.lien || a.type === 'reunion' || etat.proprietaire) && h('div', { className: 'rang' }, a.lien && externe(a.lien, 'Ouvrir le lien', 'btn mini'), a.type === 'reunion' && h('a', { href: '#carte', className: 'btn mini fort' }, 'Ma carte'), etat.proprietaire && effacer('annonce', a.id)));
  }
  function publierAnnonce() {
    const type = h('select', { name: 'type' }, Object.entries(TYPES).map(([v, t]) => h('option', { value: v }, t)));
    const reunion = h('div', { className: 'deux' }, champ('Date et heure (Bamako)', h('input', { type: 'datetime-local', name: 'quand' })), champ('Lieu', h('input', { name: 'lieu', placeholder: 'Ségou, ou lien Google Meet' })));
    type.addEventListener('change', () => { reunion.hidden = type.value !== 'reunion'; });
    return h('details', { className: 'bloc' }, h('summary', {}, 'Publier une annonce pour tous les membres'), formulaire([
      champ('Type', type), champ('Titre', h('input', { name: 'titre', maxLength: 120 })), reunion,
      champ('Message', h('textarea', { name: 'texte', maxLength: 2000 })), champ('Lien', h('input', { name: 'lien', inputMode: 'url' }), 'Facultatif'), envoi('Publier l’annonce')
    ], async (d) => { await puis('/api/developers/annonces', Object.fromEntries(d), 'Annonce publiée.')(); }));
  }
  function ligneTache(t) {
    const action = (a, m) => puis(`/api/developers/taches/${t.id}`, { action: a }, m);
    const mienne = t.moi || (etat.proprietaire && t.nom);
    return h('li', { className: `tache${t.statut === 'faite' ? ' faite' : ''}` }, h('span', {}, t.titre), h('span', { className: 'rang' },
      t.statut === 'libre' && bouton('Prendre', 'mini bleu', action('prendre', 'La tâche est à vous.')),
      t.nom && h('span', { className: 'doux petit' }, t.moi ? 'Vous' : t.nom),
      t.statut === 'en-cours' && mienne && [bouton('Terminer', 'mini fort', action('finir', 'Tâche terminée. Bravo.')), bouton('Laisser', 'mini', action('laisser'))]));
  }

  const PAGES = {
    accueil: ['Accueil', () => {
      const miennes = tableau.taches.filter((t) => t.moi && t.statut === 'en-cours');
      const prenom = (etat.profil?.nom || etat.compte.nom || '').split(' ')[0];
      return page(prenom ? `Bienvenue ${prenom}` : 'Bienvenue', `${pluriel(tableau.projets.filter((p) => p.etat === 'actif').length, 'projet')} en cours.`,
        etat.proprietaire && publierAnnonce(),
        h('div', { className: 'colonnes' },
          h('div', { style: 'display:grid;gap:18px' }, tableau.annonces.length ? tableau.annonces.map(annonce) : h('div', { className: 'bloc' }, h('h2', {}, 'Annonces'), h('p', { className: 'vide' }, 'Les réunions, les liens et les nouveautés de Minta Services s’afficheront ici.'))),
          h('div', { style: 'display:grid;gap:18px' },
            h('section', { className: 'bloc' }, h('h2', {}, 'Les membres'), h('p', { 'data-compte': '' }, compte()), h('div', { className: 'presents' }, connectes().slice(0, 8).map((m) => h('a', { href: '#membres', title: m.nom, 'aria-label': m.nom }, portrait(m)))), h('a', { href: '#membres', className: 'btn' }, 'Voir tout le monde')),
            !etat.profil?.carte && h('section', { className: 'bloc' }, h('h2', {}, 'Votre carte développeur'), h('p', {}, 'Elle porte votre nom, votre numéro et votre QR code. On la demande à l’entrée des réunions.'), h('a', { href: '#carte', className: 'btn fort' }, 'Créer ma carte')),
            h('section', { className: 'bloc' }, h('h2', {}, 'Mes tâches'), miennes.length ? h('ul', { className: 'liste' }, miennes.map(ligneTache)) : [h('p', { className: 'vide' }, 'Vous n’avez pas de tâche en cours.'), h('a', { href: '#projets', className: 'btn' }, 'Choisir une tâche')]),
            h('section', { className: 'bloc' }, h('h2', {}, 'Derniers messages'), tableau.messages.length ? h('ul', { className: 'liste' }, tableau.messages.slice(-3).reverse().map((m) => h('li', {}, h('b', {}, m.nom), h('span', { className: 'texte' }, m.texte.length > 140 ? `${m.texte.slice(0, 140)}…` : m.texte)))) : h('p', { className: 'vide' }, 'Personne n’a encore écrit.'), h('a', { href: '#discussion', className: 'btn' }, 'Ouvrir la discussion')))));
    }],
    projets: ['Projets', () => page('Projets', 'Rejoignez un outil, puis prenez une tâche libre.',
      tableau.projets.map((p) => h('section', { className: 'bloc' },
        h('div', { className: 'rang' }, h('h2', {}, p.titre), p.etat !== 'actif' && h('span', { className: 'etiquette' }, p.etat === 'pause' ? 'En pause' : 'Terminé'), h('span', { className: 'pousse' }, p.rejoint ? bouton('Quitter', 'mini', puis(`/api/developers/projets/${p.id}/rejoindre`, { oui: false })) : bouton('Rejoindre', 'mini bleu', puis(`/api/developers/projets/${p.id}/rejoindre`, { oui: true }, `Vous êtes dans l’équipe ${p.titre}.`)))),
        h('p', {}, p.resume),
        h('p', { className: 'doux petit' }, p.equipe.length ? `Équipe : ${p.equipe.join(', ')}` : 'Aucun membre pour l’instant.'),
        p.lien && h('p', {}, externe(p.lien, p.lien.replace(/^https?:\/\/|\/$/g, ''))),
        (() => { const t = tableau.taches.filter((x) => x.projet === p.id); return t.length ? h('ul', { className: 'liste' }, t.map(ligneTache)) : h('p', { className: 'vide' }, 'Pas encore de tâche. Proposez la première.'); })(),
        h('details', {}, h('summary', {}, 'Ajouter une tâche'), formulaire([champ('Ce qu’il faut faire', h('input', { name: 'titre', maxLength: 160 })), envoi('Ajouter la tâche', 'bleu')], async (d) => puis('/api/developers/taches', { projet: p.id, titre: d.get('titre') }, 'Tâche ajoutée.')())),
        etat.proprietaire && h('details', {}, h('summary', {}, 'Modifier ce projet'), formulaireProjet(p)))),
      etat.proprietaire && h('details', { className: 'bloc' }, h('summary', {}, 'Créer un projet'), formulaireProjet()))],
    livre: ['Livre', () => page('Livre', 'Se vend à part. Il s’ouvre avec le même compte.', lienLivre())],
    idees: ['Idées', () => page('Idées', 'Quel outil devons-nous construire ensuite ? Votez pour décider.',
      h('details', { className: 'bloc', open: !tableau.idees.length }, h('summary', {}, 'Proposer une idée'), formulaire([champ('Nom de l’outil', h('input', { name: 'titre', maxLength: 100 })), champ('À quoi il sert, et pour qui', h('textarea', { name: 'detail', maxLength: 1000 })), envoi('Proposer l’idée')], async (d) => puis('/api/developers/idees', Object.fromEntries(d), 'Idée proposée.')())),
      tableau.idees.length ? h('div', { className: 'bloc' }, h('ul', { className: 'liste' }, tableau.idees.map((i) => {
        const vote = bouton('', 'vote', puis(`/api/developers/idees/${i.id}/vote`, {}));
        vote.append(h('b', {}, String(i.votes)), i.vote ? 'Voté' : 'Voter'); vote.setAttribute('aria-pressed', i.vote);
        return h('li', { className: 'idee' }, vote, h('div', {}, h('h3', {}, i.titre), i.detail && h('p', { className: 'texte' }, i.detail), h('p', { className: 'doux petit' }, `Proposé par ${i.moi ? 'vous' : i.nom}`), (i.moi || etat.proprietaire) && h('div', {}, effacer('idee', i.id))));
      }))) : h('p', { className: 'vide' }, 'Aucune idée pour l’instant. La vôtre peut être la première.'))],
    discussion: ['Discussion', () => page('Discussion', 'Posez vos questions, montrez votre avancement.',
      h('div', { className: 'bloc' }, h('ul', { className: 'liste', id: 'messages' }, messages())),
      h('div', { className: 'bloc' }, formulaire([champ('Votre message', h('textarea', { name: 'texte', maxLength: 2000 })), champ('Sujet', h('select', { name: 'projet' }, h('option', { value: '' }, 'Général'), tableau.projets.map((p) => h('option', { value: p.id }, p.titre)))), envoi('Envoyer le message')], async (d) => puis('/api/developers/messages', Object.fromEntries(d))())))],
    membres: ['Membres', () => page('Membres', 'Tous les membres ont payé leur accès. Le point vert montre qui est en ligne.',
      h('p', {}, h('b', { 'data-compte': '' }, compte())),
      h('div', { className: 'membres' }, connectes().map(ficheMembre)),
      h('p', { className: 'doux petit' }, 'Votre téléphone et votre e-mail ne sont visibles que par Minta Services.'))],
    carte: ['Ma carte', pageCarte],
    profil: ['Mon profil', () => page('Mon profil', `Connecté avec ${etat.compte.email}`, h('div', { className: 'bloc' }, formulaireProfil('Enregistrer mon profil', async () => { etat = await api('/api/developers/etat'); await recharger(); entete(); afficher(); avis('Profil enregistré.'); })))],
    admin: ['Administration', pageAdmin, true],
    scanner: ['Scanner une carte', pageScanner, true],
    inscriptions: ['Inscriptions', pageInscriptions, true]
  };

  function formulaireProjet(p) {
    return formulaire([
      champ('Nom du projet', h('input', { name: 'titre', maxLength: 80, value: p?.titre || '' })),
      champ('Description', h('textarea', { name: 'resume', maxLength: 300, value: p?.resume || '' })),
      champ('Lien', h('input', { name: 'lien', inputMode: 'url', value: p?.lien || '' }), 'Facultatif'),
      champ('État', h('select', { name: 'etat' }, [['actif', 'En cours'], ['pause', 'En pause'], ['termine', 'Terminé']].map(([v, t]) => h('option', { value: v, selected: v === (p?.etat || 'actif') }, t)))),
      envoi(p ? 'Enregistrer le projet' : 'Créer le projet', 'bleu')
    ], async (d) => puis('/api/developers/projets', { ...Object.fromEntries(d), id: p?.id }, p ? 'Projet enregistré.' : 'Projet créé.')());
  }
  function messages() {
    if (!tableau.messages.length) return h('li', { className: 'vide' }, 'Personne n’a encore écrit. Présentez-vous.');
    return tableau.messages.map((m) => h('li', { className: 'message' },
      h('span', { className: 'initiales', 'aria-hidden': 'true' }, m.fondateur ? h('img', { src: `${BASE}images/photos/issa-minta-portrait.webp`, alt: '' }) : initiales(m.nom)),
      h('div', {}, h('span', {}, h('b', {}, m.nom), m.fondateur ? ' (fondateur) ' : ' ', h('span', { className: 'doux petit' }, `${date(m.date)}${m.projet && projetDe(m.projet) ? `, ${projetDe(m.projet).titre}` : ''}`)), h('span', { className: 'texte' }, m.texte), (m.moi || etat.proprietaire) && effacer('message', m.id))));
  }

  /* Carte */
  const codeQr = (numero) => { const q = window.qrcode(0, 'M'); q.addData(`MSD-${numero}`); q.make(); return q; };
  function dessinQr(numero) {
    const q = codeQr(numero); const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const trace = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [a, v] of Object.entries({ viewBox: `-2 -2 ${n + 4} ${n + 4}`, role: 'img', 'aria-label': `QR code du membre ${numero}`, 'shape-rendering': 'crispEdges' })) svg.setAttribute(a, v);
    trace.setAttribute('d', d); trace.setAttribute('fill', '#0b1f4d'); svg.append(trace);
    return svg;
  }
  const numeroLisible = (n) => `${n.slice(0, 3)} ${n.slice(3)}`;
  const MERCI = 'Bienvenue sur le Developer Dashboard. Merci de construire avec nous.';
  function pageCarte() {
    const p = etat.profil;
    if (!p) return page('Ma carte', 'Remplissez votre profil : ces informations seront sur la carte.', h('div', { className: 'bloc' }, formulaireProfil('Enregistrer et continuer', async () => { etat = await api('/api/developers/etat'); await recharger(); entete(); afficher(); })));
    if (!p.carte) {
      return page('Ma carte', 'Votre carte de membre Minta Services Developer.', h('div', { className: 'bloc' },
        h('p', {}, 'Elle affichera ces informations. Vérifiez-les avant de la créer.'),
        h('div', { className: 'moyens' }, [['Nom', p.nom], ['Utilisateur', `@${p.pseudo}`], ['Téléphone', p.whatsapp], ['E-mail', etat.compte.email]].map(([t, v]) => h('div', {}, h('span', { className: 'doux' }, t), h('span', { style: 'overflow-wrap:anywhere;text-align:right' }, v)))),
        h('div', { className: 'rang' }, bouton('Créer ma carte', 'fort', async () => { const r = await api('/api/developers/carte', {}); etat.profil.carte = r.carte; afficher(); avis('Votre carte est prête.'); }), h('a', { href: '#profil', className: 'btn' }, 'Corriger mon profil'))));
    }
    const role = etat.proprietaire ? 'Fondateur' : 'Membre développeur';
    return page('Ma carte', null, h('div', { className: 'carte-zone' },
      h('article', { className: 'carte', 'aria-label': 'Carte développeur' },
        h('div', { className: 'carte-haut' },
          h('img', { src: `${BASE}images/logo-minta-horizontal.webp`, alt: 'Minta Services', width: 722, height: 120 }),
          h('p', { className: 'carte-merci' }, MERCI),
          h('p', { className: 'carte-nom' }, p.nom),
          h('p', { className: 'carte-role' }, role),
          h('dl', {}, [['Utilisateur', `@${p.pseudo}`], ['Téléphone', p.whatsapp], ['E-mail', etat.compte.email]].map(([t, v]) => h('div', {}, h('dt', {}, t), h('dd', {}, v))))),
        h('div', { className: 'carte-bas' }, dessinQr(p.carte.numero), h('p', { className: 'carte-numero' }, numeroLisible(p.carte.numero)))),
      h('div', { className: 'carte-aide' },
        h('h2', {}, 'À l’entrée de la réunion'),
        h('p', {}, 'Ouvrez cette page et montrez le QR code. Si l’appareil ne le lit pas, donnez les 7 chiffres.'),
        h('p', {}, 'Enregistrez l’image dans votre téléphone pour l’avoir même sans internet.'),
        bouton('Enregistrer ma carte en image', 'fort', () => telecharger(p, role)),
        h('p', { className: 'doux petit' }, 'La carte est personnelle. Le QR code contient seulement votre numéro de membre, pas votre téléphone ni votre e-mail.'))));
  }
  async function telecharger(p, role) {
    const logo = new Image(); logo.src = `${BASE}images/logo-minta-horizontal.webp`;
    await Promise.all([logo.decode(), document.fonts.ready]);
    const c = h('canvas', { width: 1050, height: 1720 }); const x = c.getContext('2d');
    const police = (graisse, taille, large) => { x.font = `${graisse} ${taille}px Archivo, sans-serif`; if ('fontStretch' in x) x.fontStretch = large ? 'expanded' : 'normal'; };
    const couper = (texte, largeur) => { const lignes = ['']; for (const mot of texte.split(' ')) { const essai = `${lignes.at(-1)} ${mot}`.trim(); if (x.measureText(essai).width > largeur && lignes.at(-1)) lignes.push(mot); else lignes[lignes.length - 1] = essai; } return lignes; };
    x.fillStyle = '#0b1f4d'; x.fillRect(0, 0, 1050, 1720);
    x.strokeStyle = '#f28c28'; x.lineWidth = 42; x.beginPath(); x.ellipse(1256, 262, 450, 195, -0.56, 0, Math.PI * 2); x.stroke();
    x.drawImage(logo, 66, 66, 534, 89);
    x.fillStyle = '#d5def0'; police(400, 40); let y = 220; for (const l of couper(MERCI, 660)) { x.fillText(l, 66, y); y += 54; }
    x.fillStyle = '#fff'; let taille = 82; let nom; do { police(800, taille, true); nom = couper(p.nom, 720); taille -= 4; } while (taille > 24 && (nom.length > 2 || nom.some((l) => x.measureText(l).width > 900))); y += 96; for (const l of nom) { x.fillText(l, 66, y, 900); y += 92; }
    x.fillStyle = '#ffc98d'; police(700, 44); x.fillText(role, 66, y - 14); y += 62;
    for (const [t, v] of [['Utilisateur', `@${p.pseudo}`], ['Téléphone', p.whatsapp], ['E-mail', etat.compte.email]]) { police(400, 42); x.fillStyle = '#aebddb'; x.fillText(t, 66, y); x.fillStyle = '#fff'; x.fillText(v, 300, y, 690); y += 60; }
    x.fillStyle = '#fff'; x.fillRect(0, 960, 1050, 760);
    const q = codeQr(p.carte.numero); const n = q.getModuleCount(); const m = Math.floor(560 / n); const x0 = Math.round((1050 - n * m) / 2);
    x.fillStyle = '#0b1f4d'; for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) if (q.isDark(a, b)) x.fillRect(x0 + b * m, 1020 + a * m, m, m);
    police(700, 84); x.textAlign = 'center'; x.fillText(numeroLisible(p.carte.numero), 525, 1665);
    const url = URL.createObjectURL(await new Promise((ok) => c.toBlob(ok, 'image/png')));
    h('a', { href: url, download: `carte-minta-developer-${p.carte.numero}.png` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  /* Contrôle à l'entrée */
  function arreterCamera() { if (!camera) return; camera.actif = false; camera.flux?.getTracks().forEach((t) => t.stop()); camera = null; }
  function chargerScript(src) { return new Promise((ok, non) => { const s = h('script', { src }); s.onload = ok; s.onerror = () => non(new Error('Le lecteur de QR code n’a pas pu se charger.')); document.head.append(s); }); }
  function pageScanner() {
    const verdict = h('div', { 'aria-live': 'assertive' });
    const cadre = h('div', { className: 'camera' }, h('p', {}, 'La caméra est éteinte.'));
    const verifier = async (code) => {
      const r = await api('/api/developers/scan', { code });
      navigator.vibrate?.(r.ok ? 120 : [120, 80, 120]);
      verdict.replaceChildren(h('div', { className: `verdict ${r.ok ? 'oui' : 'non'}` }, h('strong', {}, r.ok ? 'OK' : 'Non'), r.nom && h('p', {}, h('b', {}, r.nom), ` @${r.pseudo}, ${numeroLisible(r.numero)}`), h('p', {}, r.ok ? (r.dejaVu ? `Attention : cette carte est déjà passée à ${date(r.dejaVu, { hour: '2-digit', minute: '2-digit' })}.` : 'Membre confirmé, il peut entrer.') : r.raison)));
    };
    const eteindre = () => { arreterCamera(); cadre.replaceChildren(h('p', {}, 'La caméra est éteinte.')); demarrerCamera.textContent = 'Allumer la caméra'; };
    const demarrerCamera = bouton('Allumer la caméra', 'fort', async () => {
      if (camera?.flux?.active) return eteindre();
      arreterCamera();
      const session = { actif: true }; camera = session;
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Ce navigateur ne donne pas accès à la caméra. Tapez le numéro.');
      let flux;
      try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { throw new Error('Autorisez la caméra dans votre navigateur, ou tapez le numéro.'); }
      session.flux = flux;
      if (!session.actif) { flux.getTracks().forEach((t) => t.stop()); return; }
      let natif = null;
      try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) natif = new BarcodeDetector({ formats: ['qr_code'] }); } catch {}
      if (!natif && !window.jsQR) await chargerScript(`${BASE}js/vendor/jsqr-1.4.0.js`);
      const video = h('video', { muted: true, playsInline: true, srcObject: flux });
      cadre.replaceChildren(video, h('span', { className: 'viseur' }));
      await video.play();
      demarrerCamera.textContent = 'Éteindre la caméra';
      const toile = document.createElement('canvas'); const x = toile.getContext('2d', { willReadFrequently: true });
      let dernier = ''; let vuLe = 0;
      const lire = async () => {
        if (!session.actif) return;
        try {
          let valeur = '';
          if (natif) valeur = (await natif.detect(video))[0]?.rawValue || '';
          else if (video.videoWidth) { const k = Math.min(1, 640 / video.videoWidth); toile.width = video.videoWidth * k; toile.height = video.videoHeight * k; x.drawImage(video, 0, 0, toile.width, toile.height); valeur = window.jsQR(x.getImageData(0, 0, toile.width, toile.height).data, toile.width, toile.height, { inversionAttempts: 'dontInvert' })?.data || ''; }
          if (valeur && valeur === dernier) { if (Date.now() - vuLe < 4000) valeur = ''; vuLe = Date.now(); }
          if (valeur) { dernier = valeur; vuLe = Date.now(); await verifier(valeur); }
        } catch (e) { if (e.statut !== undefined || /Connexion/.test(e.message)) avis(e.message, true); }
        setTimeout(lire, 220);
      };
      lire();
    });
    return page('Scanner une carte', 'Placez le QR code du membre devant la caméra. La réponse s’affiche en dessous.', verdict, cadre, h('div', { className: 'rang' }, demarrerCamera),
      h('div', { className: 'bloc', style: 'max-width:560px' }, formulaire([champ('Ou tapez le numéro de la carte', h('input', { name: 'code', inputMode: 'numeric', autocomplete: 'off', placeholder: '123 4567', maxLength: 12 })), envoi('Vérifier', 'bleu')], async (d, f) => { await verifier(d.get('code')); f.reset(); })));
  }

  function pageInscriptions() {
    const zone = h('div', { style: 'display:grid;gap:14px' }, h('p', { className: 'vide' }, 'Chargement…'));
    const statut = (i, s, m) => async () => { await api('/api/developers/inscriptions/statut', { id: i.id, statut: s }); await recharger(); await charger(); avis(m); };
    const vu = (i) => h('p', { className: 'petit' }, h('i', { className: `point${i.enLigne ? ' ici' : ''}` }), i.enLigne ? ' En ligne maintenant' : i.vu ? ` Dernière visite : ${date(i.vu)}` : ' Pas encore revenu');
    const charger = async () => {
      const { inscriptions, sansProfil } = await api('/api/developers/inscriptions');
      zone.replaceChildren(...(inscriptions.length ? inscriptions.map((i) => h('article', { className: 'bloc' },
        h('div', { className: 'rang' }, h('h3', {}, i.nom), h('span', { className: 'doux' }, `@${i.pseudo}`), h('span', { className: `etiquette pousse ${i.statut === 'actif' && !i.paye ? 'reunion' : ''}` }, i.statut === 'supprime' ? 'Supprimé' : i.statut === 'suspendu' ? 'Suspendu' : i.paye ? 'Accès ouvert' : i.reference ? `Paiement à vérifier : ${i.reference}` : 'Pas encore payé')),
        vu(i),
        h('p', { className: 'petit' }, `${i.whatsapp}, ${i.email}${i.ville ? `, ${i.ville}` : ''}`),
        h('p', { className: 'doux petit' }, `${NIVEAUX[i.niveau]?.[0]}. ${i.competences.join(', ')}.${i.carte ? ` Carte ${numeroLisible(i.carte.numero)}.` : ''}`),
        i.lien && h('p', { className: 'petit' }, externe(i.lien, 'Voir son travail')),
        h('div', { className: 'rang' },
          externe(`https://wa.me/${i.whatsapp.replace(/\D/g, '')}`, 'WhatsApp', 'btn mini'),
          i.statut === 'actif' ? bouton('Suspendre', 'mini', statut(i, 'suspendu', 'Accès suspendu.')) : bouton('Réactiver', 'mini bleu', statut(i, 'actif', 'Accès réactivé.')),
          i.statut !== 'supprime' && confirmer(h('button', { type: 'button', className: 'mini danger' }, 'Supprimer du groupe'), 'Toucher encore pour supprimer', statut(i, 'supprime', `${i.nom} n’est plus dans le groupe.`))))) : [h('p', { className: 'vide' }, 'Aucune inscription pour l’instant.')]),
        ...(sansProfil.length ? [h('h2', {}, 'Comptes sans profil'), h('p', { className: 'doux petit' }, 'Ils ont ouvert la page avec leur compte, mais n’ont pas rempli leur profil.'), ...sansProfil.map((c) => h('article', { className: 'bloc' }, h('h3', {}, c.nom || c.email), vu(c), h('p', { className: 'petit' }, c.email)))] : []));
    };
    charger().catch((e) => avis(e.message, true));
    return page('Inscriptions', 'Qui est inscrit, qui a payé et qui est en ligne.', h('div', { className: 'rang' }, externe(`${API}/admin/paiements`, 'Valider les paiements', 'btn fort')), zone);
  }

  function pageAdmin() {
    const zone = h('section', { className: 'diag', 'aria-label': 'Diagnostic' }, h('p', {}, 'Vérification en cours…'));
    const charger = async () => {
      const { etats, chiffres: c, journal } = await api('/api/developers/diagnostic');
      const pannes = etats.filter((e) => e.etat !== 'ok').length;
      zone.replaceChildren(
        h('div', { className: 'rang' }, h('h2', {}, pannes ? `${pannes} à vérifier sur ${etats.length}` : 'Tout fonctionne'), h('span', { className: 'pousse' }, bouton('Vérifier encore', 'mini', charger))),
        h('p', { className: 'diag-resume' }, `${pluriel(c.membres, 'membre')}, ${c.enLigne} en ligne, ${pluriel(c.inscrits, 'inscription')}, ${pluriel(c.paiements, 'paiement')} à vérifier`),
        h('ul', { className: 'diag-etats' }, etats.map((e) => h('li', { className: e.etat }, h('b', {}, e.nom), h('span', {}, e.etat === 'ok' ? 'Fonctionne' : 'Problème'), h('p', {}, e.detail), e.faire && h('p', { className: 'faire' }, `À faire : ${e.faire}`)))),
        h('h2', {}, 'Ce qui s’est passé'),
        h('ul', { className: 'diag-journal' }, journal.length ? journal.map((j) => h('li', { className: j.type === 'echec' ? 'alerte' : '' }, h('time', {}, date(j.date)), h('span', {}, j.detail), j.email && h('small', {}, j.email))) : h('li', {}, 'Rien pour le moment. Les connexions et vos changements s’afficheront ici.')));
    };
    charger().catch((e) => zone.replaceChildren(h('p', {}, e.message), bouton('Réessayer', 'mini', charger)));
    return page('Administration', 'Seul votre compte peut ouvrir cette page.',
      h('div', { className: 'rang' }, h('a', { href: '#inscriptions', className: 'btn fort' }, 'Gérer les membres'), externe(`${API}/admin/paiements`, 'Valider les paiements', 'btn'), h('a', { href: '#scanner', className: 'btn' }, 'Scanner une carte'), h('a', { href: '#accueil', className: 'btn' }, 'Publier une annonce')),
      zone,
      h('div', { className: 'rang' }, externe(`${API}/diagnostic`, 'Diagnostic de Mande-IA', 'btn'), externe('https://data.mintaservices.com/admin', 'Admin de Data-Collections', 'btn')));
  }

  function entete() {
    const quitter = bouton('Déconnexion', '', async () => { await api('/api/auth', { action: 'logout' }); history.replaceState(null, '', location.pathname); await demarrer(); });
    const admin = (!etat?.compte || etat.proprietaire) && h('a', { href: '#admin', className: 'haut-admin' }, 'Admin');
    $('compte').replaceChildren(...(admin ? [admin] : []), ...(etat?.compte ? [h('span', {}, etat.profil?.nom || etat.compte.nom || etat.compte.email), quitter] : []));
  }
  const ouvertes = () => Object.entries(PAGES).filter(([, p]) => !p[2] || etat.proprietaire);
  function afficher() {
    if (etat?.etape !== 'ouvert') return;
    arreterCamera(); $('avis').hidden = true;
    const demande = location.hash.slice(1);
    const cle = ouvertes().some(([k]) => k === demande) ? demande : 'accueil';
    $('cadre').classList.add('ouvert');
    $('tete').hidden = cle !== 'accueil';
    const menu = $('menu'); menu.hidden = false;
    let admin = false;
    menu.replaceChildren(...ouvertes().map(([k, [t, , reserve]]) => { const debut = reserve && !admin; if (debut) admin = true; return h('a', { href: `#${k}`, className: debut ? 'admin-debut' : '', 'aria-current': k === cle ? 'page' : null }, t); }));
    const actif = menu.querySelector('[aria-current]'); menu.scrollLeft = actif.offsetLeft - 60;
    vue.replaceChildren(PAGES[cle][1]());
  }
  window.addEventListener('hashchange', () => { if (etat?.etape === 'compte' && location.hash === '#admin') { ecranCompte('admin'); $('inscription').scrollIntoView({ block: 'start' }); return; } afficher(); window.scrollTo(0, 0); vue.querySelector('h1')?.focus({ preventScroll: true }); });
  window.addEventListener('pagehide', arreterCamera);
  setInterval(battement, 60000);
  document.addEventListener('visibilitychange', battement);

  async function demarrer() {
    arreterCamera();
    try { etat = await api('/api/developers/etat'); }
    catch (e) { vue.replaceChildren(h('div', { className: 'attente' }, h('p', {}, e.message), bouton('Réessayer', 'bleu', demarrer))); return; }
    entete();
    if (etat.etape === 'compte') {
      let email = '';
      try { email = sessionStorage.getItem('dev-email') || ''; sessionStorage.removeItem('dev-email'); } catch {}
      const cible = location.hash.slice(1);
      ecranCompte(['connexion', 'admin'].includes(cible) ? cible : 'creer', email);
      if (cible === 'admin') $('inscription').scrollIntoView({ block: 'start' });
      if (['connexion', 'inscription'].includes(cible)) { history.replaceState(null, '', location.pathname); $('inscription').scrollIntoView({ block: 'start' }); }
      return;
    }
    if (etat.etape === 'profil') return entree(1, 'Mon profil de développeur', h('p', { className: 'doux' }, 'Votre niveau et vos connaissances aident à former les équipes. Vous débutez complètement ? Commencez par ', h('a', { href: '../../academy/' }, 'Minta Academy'), '.'), formulaireProfil('Continuer vers le paiement', async () => { await demarrer(); $('inscription')?.scrollIntoView({ block: 'start' }); }));
    if (etat.etape === 'paiement') return ecranPaiement();
    if (etat.etape === 'suspendu') return entree(null, 'Accès fermé', h('p', {}, 'Votre accès au dashboard est fermé. Écrivez-nous si vous pensez que c’est une erreur.'), externe(whatsapp(`Bonjour, mon accès au Developer Dashboard est fermé. Mon compte : ${etat.compte.email}`), 'Écrire sur WhatsApp', 'btn wa'));
    try { await recharger(); } catch (e) { vue.replaceChildren(h('p', { className: 'attente' }, e.message)); return; }
    afficher();
  }
  (async () => {
    const params = new URLSearchParams(location.search);
    if (params.has('paiement')) {
      if (params.get('paiement') === 'annule') avis('Paiement annulé. Rien n’a été débité.');
      if (params.get('ref')) await api('/api/paiement/verifier', { reference: params.get('ref') }).catch(() => {});
      history.replaceState(null, '', location.pathname + location.hash);
    }
    await demarrer();
  })();
})();
