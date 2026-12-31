(() => {
  const API = window.DEV_API ?? 'https://ia.mintaservices.com';
  const PDF = `${API}/api/livre/pdf`;
  const TAILLE_MAX_MO = 40;
  const $ = (id) => document.getElementById(id);
  const zone = $('achat');
  let etat = null;

  const h = (balise, props = {}, ...enfants) => {
    const noeud = document.createElement(balise);
    for (const [cle, valeur] of Object.entries(props || {})) {
      if (valeur === undefined || valeur === null || valeur === false) continue;
      if (cle in noeud) noeud[cle] = valeur; else noeud.setAttribute(cle, valeur);
    }
    noeud.append(...enfants.flat(3).filter((e) => e !== null && e !== undefined && e !== false && e !== ''));
    return noeud;
  };
  const fcfa = (n) => `${Number(n).toLocaleString('fr-FR').replace(/\s/g, ' ')} FCFA`;
  const mo = (n) => `${(n / 1048576).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
  const externe = (href, texte, className) => h('a', { href, target: '_blank', rel: 'noopener', className }, texte);
  const whatsapp = (texte) => `https://wa.me/${etat?.whatsapp || '22377295259'}?text=${encodeURIComponent(texte)}`;

  let minuterie;
  function avis(texte, mal = false) {
    const boite = $('avis');
    boite.textContent = texte; boite.className = mal ? 'avis mal' : 'avis'; boite.hidden = false;
    clearTimeout(minuterie); minuterie = setTimeout(() => { boite.hidden = true; }, 5000);
  }
  async function api(chemin, corps, type = 'application/json') {
    let reponse;
    try { reponse = await fetch(API + chemin, { credentials: 'include', ...(corps && { method: 'POST', headers: { 'content-type': type }, body: type === 'application/json' ? JSON.stringify(corps) : corps }) }); }
    catch { throw new Error('Connexion impossible. Vérifiez votre internet, puis réessayez.'); }
    const donnees = await reponse.json().catch(() => ({}));
    if (reponse.ok) return donnees;
    throw Object.assign(new Error(donnees.error || (reponse.status === 429 ? 'Trop de demandes. Patientez quelques minutes.' : reponse.status === 413 ? 'Ce fichier est trop lourd pour le serveur.' : 'Le serveur ne répond pas. Réessayez dans un instant.')), { statut: reponse.status, code: donnees.code });
  }
  async function agir(b, action) {
    b.disabled = true;
    try { await action(); } catch (e) { avis(e.message, true); if (e.statut === 401) await demarrer(); }
    b.disabled = false;
  }
  const bouton = (texte, classe, action) => { const b = h('button', { type: 'button', className: classe }, texte); b.addEventListener('click', () => agir(b, action)); return b; };
  const champ = (texte, controle, aide) => h('label', { className: 'champ' }, texte, controle, aide && h('small', {}, aide));
  const prix = () => h('div', {}, h('p', { className: 'prix' }, fcfa(etat.prix)), h('p', { className: 'doux' }, 'Une seule fois, accès sans limite de temps'));
  const montrer = (...contenu) => zone.replaceChildren(...contenu.flat().filter(Boolean));

  function ecranCompte(mode = 'creer', emailConnu = '') {
    const creer = mode === 'creer';
    const oubli = mode === 'oubli';
    const email = h('input', { type: 'email', name: 'email', autocomplete: 'email', required: true, value: emailConnu });
    const vers = (texte, cible) => { const b = h('button', { type: 'button', className: 'lien' }, texte); b.addEventListener('click', () => { ecranCompte(cible, email.value); zone.querySelector('input').focus(); }); return b; };
    const erreur = h('p', { className: 'erreur', role: 'alert' });
    const valider = h('button', { type: 'submit', className: 'fort' }, oubli ? 'Recevoir le lien' : creer ? 'Créer mon compte et continuer' : 'Me connecter');
    const f = h('form', { noValidate: true },
      ...[creer && champ('Nom complet', h('input', { name: 'nom', autocomplete: 'name' })),
        champ('E-mail', email),
        creer && champ('Téléphone', h('input', { type: 'tel', name: 'telephone', autocomplete: 'tel', placeholder: '+223 70 00 00 00' })),
        !oubli && champ('Mot de passe', h('input', { type: 'password', name: 'motdepasse', autocomplete: creer ? 'new-password' : 'current-password' }), creer && '8 caractères au minimum')],
      erreur, valider);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = new FormData(f);
      erreur.textContent = ''; valider.disabled = true;
      try {
        if (oubli) {
          const r = await api('/api/auth/oubli', { email: d.get('email') });
          return f.replaceWith(h('p', {}, r.message, ' Choisissez votre nouveau mot de passe, puis revenez sur cette page.'));
        }
        const telephone = String(d.get('telephone') || '');
        if (creer && telephone.replace(/\D/g, '').length < 8) throw new Error('Entrez votre numéro de téléphone.');
        await api('/api/auth', { action: creer ? 'register' : 'login', name: d.get('nom'), email: d.get('email'), phone: telephone, password: d.get('motdepasse') });
        await demarrer();
      } catch (x) {
        const google = /Google/.test(x.message);
        erreur.replaceChildren(google ? 'Ce compte utilise Google. Connectez-vous d’abord dans Mande-IA avec Google, puis rechargez cette page. ' : x.message, ...(google ? [externe('https://ia.mintaservices.com/app', 'Ouvrir Mande-IA')] : x.code === 'existe' ? [' ', vers('Me connecter', 'connexion')] : []));
      } finally { valider.disabled = false; }
    });
    montrer(prix(), h('h2', {}, oubli ? 'Mot de passe oublié' : creer ? 'Acheter le livre' : 'Me connecter'),
      !oubli && h('p', { className: 'doux' }, creer ? 'Créez votre compte. Le livre y restera attaché.' : 'Le même compte sert pour Mande-IA et pour le Developer Dashboard.'),
      f,
      h('div', { className: 'rang' }, creer ? vers('J’ai déjà un compte', 'connexion') : [etat.enVente && vers('Créer un compte', 'creer'), !oubli ? vers('Mot de passe oublié', 'oubli') : vers('Revenir à la connexion', 'connexion')]));
  }

  function ecranFerme() {
    montrer(prix(), h('h2', {}, 'Bientôt en vente'), h('p', {}, 'Le Professeur Minta relit la dernière version. Écrivez-nous pour être prévenu à l’ouverture.'),
      externe(whatsapp('Bonjour, prévenez-moi quand le livre d’architecture est en vente.'), 'Me prévenir sur WhatsApp', 'btn wa'),
      !etat.compte && (() => { const b = h('button', { type: 'button', className: 'lien' }, 'Me connecter'); b.addEventListener('click', () => ecranCompte('connexion')); return b; })());
  }

  function instructions(m) {
    return [
      h('p', {}, `Envoyez ${fcfa(m.amount)} au nom de `, h('b', {}, m.nom), ', puis envoyez la capture sur WhatsApp avec votre référence.'),
      h('div', { className: 'moyens' },
        m.moyens.map((x) => h('div', {}, h('span', {}, x.nom), /^https:\/\//i.test(x.valeur) ? externe(x.valeur, 'Payer avec ce lien') : h('b', {}, x.valeur))),
        h('div', {}, h('span', {}, 'Votre référence'), h('b', {}, m.reference))),
      externe(`https://wa.me/${m.whatsapp}?text=${encodeURIComponent(`Bonjour, j’ai payé ${fcfa(m.amount)} pour le livre d’architecture. Référence : ${m.reference}. Compte : ${m.email}. Voici la capture.`)}`, 'Envoyer ma capture sur WhatsApp', 'btn wa')];
  }

  function ecranPaiement() {
    const actions = h('div', { style: 'display:grid;gap:14px' });
    const verifier = bouton('J’ai payé, vérifier mon accès', '', async () => {
      if (etat.paiement?.status === 'pending') await api('/api/paiement/verifier', { reference: etat.paiement.reference }).catch(() => {});
      const frais = await api('/api/livre/etat');
      if (frais.etape === 'ouvert') return demarrer();
      avis('Paiement pas encore confirmé. Vous recevrez un e-mail dès que le livre est ouvert.');
    });
    const attente = etat.paiement?.status === 'pending';
    const payer = bouton(attente ? 'Revoir les instructions de paiement' : 'Payer le livre', 'fort', async () => {
      let r;
      try { r = await api('/api/paiement/checkout', { plan: 'livre' }); }
      catch (e) {
        if (e.statut !== 503) throw e;
        return actions.replaceChildren(h('p', {}, 'Demandez le numéro de paiement sur WhatsApp. Nous ouvrons le livre dès la réception.'), externe(whatsapp(`Bonjour, je veux acheter le livre d’architecture (${fcfa(etat.prix)}). Mon compte : ${etat.compte.email}`), 'Écrire sur WhatsApp', 'btn wa'));
      }
      if (r.url) { location.href = r.url; return; }
      etat.paiement = { reference: r.manual.reference, status: 'pending' };
      actions.replaceChildren(...instructions(r.manual), verifier);
    });
    actions.append(payer, ...(attente ? [verifier] : []));
    montrer(prix(), h('h2', {}, attente ? 'Paiement en attente' : 'Régler le livre'),
      h('p', {}, 'Dès que le paiement est confirmé, vous pouvez lire le livre en ligne et télécharger le PDF.'),
      etat.paiement?.status === 'failed' && h('p', { className: 'erreur' }, `Le paiement ${etat.paiement.reference} n’a pas été confirmé. Recommencez, ou écrivez-nous sur WhatsApp.`),
      actions, h('p', { className: 'doux petit' }, `Connecté avec ${etat.compte.email}.`));
  }

  function ecranOuvert() {
    montrer(h('h2', {}, etat.proprietaire ? 'Votre livre' : 'Le livre est à vous'),
      etat.disponible
        ? [h('p', {}, etat.proprietaire ? 'Relisez-le comme un acheteur.' : 'Lisez-le en ligne ou gardez le PDF sur votre appareil.'),
          h('a', { className: 'btn fort', href: etat.lecteur }, 'Lire en ligne'),
          h('a', { className: 'btn', href: `${PDF}?telecharger=1` }, 'Télécharger le PDF'),
          !etat.proprietaire && h('p', { className: 'doux petit' }, `Exemplaire personnel de ${etat.compte.email}. Merci de ne pas partager le fichier.`)]
        : h('p', {}, etat.proprietaire ? 'Le PDF n’est pas encore sur le serveur. Envoyez-le ci-dessous.' : 'Le fichier arrive. Revenez dans un instant.'),
      etat.proprietaire && administration());
  }

  function administration() {
    const { ventes, attente, taille, maj } = etat.admin;
    const fichier = h('input', { type: 'file', accept: 'application/pdf,.pdf', id: 'fichier-livre' });
    const envoyer = bouton(etat.disponible ? 'Remplacer le PDF' : 'Envoyer le PDF', 'bleu', async () => {
      const f = fichier.files[0];
      if (!f) throw new Error('Choisissez d’abord le fichier PDF.');
      if (f.size > TAILLE_MAX_MO * 1048576) throw new Error(`Le PDF dépasse ${TAILLE_MAX_MO} Mo.`);
      envoyer.textContent = 'Envoi en cours…';
      try { await api('/api/livre/fichier', f, 'application/pdf'); } finally { envoyer.textContent = etat.disponible ? 'Remplacer le PDF' : 'Envoyer le PDF'; }
      await demarrer(); avis('Le PDF est sur le serveur.');
    });
    const vendre = etat.disponible && bouton(etat.enVente ? 'Fermer la vente' : 'Mettre en vente', etat.enVente ? 'danger' : 'fort', async () => {
      if (!confirm(etat.enVente ? 'Fermer la vente ? Les acheteurs gardent leur livre.' : `Mettre le livre en vente à ${fcfa(etat.prix)} ?`)) return;
      const r = await api('/api/livre/vente', { ouverte: !etat.enVente });
      await demarrer(); avis(r.enVente ? 'Le livre est en vente.' : 'La vente est fermée.');
    });
    return h('div', { className: 'livre-admin' },
      h('h3', {}, 'Espace administrateur'),
      h('p', {}, h('b', {}, etat.enVente ? 'En vente' : 'Vente fermée'), ` à ${fcfa(etat.prix)}. ${ventes.nombre} vendu${ventes.nombre > 1 ? 's' : ''}, ${fcfa(ventes.montant)} reçus.`),
      vendre,
      externe(`${API}/admin/paiements`, attente ? `Valider les paiements (${attente} en attente)` : 'Ouvrir les paiements', 'btn'),
      champ('Fichier PDF du livre', fichier, taille && etat.disponible ? `Sur le serveur : ${mo(taille)}, envoyé le ${new Date(maj).toLocaleString('fr-FR', { timeZone: 'Africa/Bamako', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : 'Seul votre compte peut l’envoyer.'),
      envoyer);
  }

  function entete() {
    if (!etat.compte) return $('compte').replaceChildren();
    $('compte').replaceChildren(h('span', {}, etat.compte.nom || etat.compte.email), bouton('Déconnexion', '', async () => { await api('/api/auth', { action: 'logout' }); await demarrer(); }));
  }
  async function demarrer() {
    try { etat = await api('/api/livre/etat'); }
    catch (e) { return montrer(h('p', {}, e.message), bouton('Réessayer', 'bleu', demarrer)); }
    entete();
    if (etat.etape === 'ouvert') return ecranOuvert();
    if (!etat.compte && location.hash === '#connexion') return ecranCompte('connexion');
    if (etat.enVente || etat.paiement?.status === 'pending') return etat.compte ? ecranPaiement() : ecranCompte();
    ecranFerme();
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
