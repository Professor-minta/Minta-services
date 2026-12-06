(() => {
  if (window.MandeIA) return;
  const script = document.currentScript;
  const base = script ? new URL('.', script.src) : new URL('/assets/js/', location.href);
  const clean = (url) => String(url).replace(/\/+$/, '');
  const API = clean(script?.dataset.api || 'https://ia.mintaservices.com');
  const APP = clean(script?.dataset.app || 'https://ia.mintaservices.com');
  const LOGO = script?.dataset.logo || new URL('../logos/mande-ia.webp', base).href;
  const WHATSAPP = '22377295259';
  const STORE = 'mia-bulle-v1';
  const REF_KEY = 'mia-ref';
  const REF_DAYS = 30;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('../css/mande-ia-bulle.css?v=1', base).href;
  document.head.append(css);

  const local = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  };
  const session = {
    get() { try { return JSON.parse(sessionStorage.getItem(STORE)) || null; } catch { return null; } },
    set(value) { try { sessionStorage.setItem(STORE, JSON.stringify(value)); } catch {} }
  };

  const ref = (() => {
    const fromUrl = String(new URLSearchParams(location.search).get('ref') || '').trim().toLowerCase();
    if (/^[a-z0-9]{4,16}$/.test(fromUrl)) { local.set(REF_KEY, { code: fromUrl, t: Date.now() }); return fromUrl; }
    const saved = local.get(REF_KEY);
    if (saved && saved.code && Date.now() - saved.t < REF_DAYS * 86400000) return saved.code;
    return '';
  })();

  const appUrl = (params = {}) => {
    const url = new URL(`${APP}/`);
    for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
    if (ref) url.searchParams.set('ref', ref);
    return url.href;
  };
  const tagLinks = (root = document) => {
    if (!ref) return;
    root.querySelectorAll(`a[href^="${APP}"]`).forEach((a) => {
      try { const url = new URL(a.href); if (!url.searchParams.has('ref')) { url.searchParams.set('ref', ref); a.href = url.href; } } catch {}
    });
  };

  const fcfa = (n) => `${Number(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ')} FCFA`;
  let catalogue = {
    domaine: { extensions: [{ id: '.com', prix: 12500 }, { id: '.net', prix: 14000 }, { id: '.org', prix: 14000 }, { id: '.africa', prix: 15000 }, { id: '.ml', prix: 20000 }] },
    hebergement: { formules: [{ nom: 'Site Mande-IA sur votre domaine', prix: 15000, periode: 'an' }, { nom: 'WordPress', prix: 2500, periode: 'mois' }] },
    vps: { formules: [{ nom: 'VPS 1 · 1 Go de mémoire', prix: 6000, periode: 'mois' }, { nom: 'VPS 2 · 2 Go de mémoire', prix: 11000, periode: 'mois' }, { nom: 'VPS 4 · 4 Go de mémoire', prix: 20000, periode: 'mois' }] },
    email: { formules: [{ nom: '1 boîte e-mail', prix: 6000, periode: 'an' }, { nom: '5 boîtes e-mail', prix: 20000, periode: 'an' }, { nom: 'Google Workspace (Gmail pro) · 1 utilisateur', prix: 5000, periode: 'mois' }] }
  };
  let catalogueLoaded = false;
  const loadCatalogue = () => {
    if (catalogueLoaded) return;
    catalogueLoaded = true;
    fetch(`${API}/api/commandes/catalogue`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data && data.catalogue && data.catalogue.domaine) { catalogue = data.catalogue; document.dispatchEvent(new CustomEvent('mande-ia:catalogue', { detail: catalogue })); } })
      .catch(() => {});
  };
  const lignes = (offre) => [
    ...(offre.extensions || []).map((e) => `- **${e.id}** : ${fcfa(e.prix)} par an`),
    ...(offre.formules || []).map((f) => `- **${f.nom}** : ${fcfa(f.prix)} par ${f.periode}`)
  ].join('\n');

  const SUJETS = {
    site: {
      label: 'Créer mon site',
      question: 'Je veux créer mon site.',
      reponse: () => 'Avec plaisir ! Mande-IA écrit votre site complet (textes, mise en page, version téléphone) et le publie tout de suite sur **nom.mintaservices.com**, avec HTTPS.\n\nDécrivez votre activité ici comme sur WhatsApp : **le nom, ce que vous vendez, votre ville, vos horaires et votre numéro WhatsApp**. Je prépare la demande pour vous.',
      attente: 'site'
    },
    prix: {
      label: 'Prix des domaines',
      question: 'Quels sont vos prix pour un nom de domaine ?',
      reponse: () => `Les noms de domaine, réservés 1 an à votre nom :\n\n${lignes(catalogue.domaine)}\n\nL'hébergement de votre site :\n\n${lignes(catalogue.hebergement)}\n\nMinta Services vérifie la disponibilité, confirme sur WhatsApp, puis livre. Paiement par Orange Money, Moov ou Wave.`,
      actions: () => [{ label: 'Réserver mon domaine', href: appUrl({ mode: 'domaine' }) }, { label: 'Toutes les offres', href: `${APP}/services` }]
    },
    email: {
      label: 'E-mail professionnel',
      question: 'Je veux une adresse e-mail professionnelle.',
      reponse: () => `Une adresse comme **contact@votre-entreprise.com**, sur téléphone et ordinateur :\n\n${lignes(catalogue.email)}\n\nIl faut un nom de domaine : si vous n'en avez pas, on le réserve en même temps.`,
      actions: () => [{ label: 'Commander mes e-mails', href: appUrl({ mode: 'email' }) }, { label: 'Réserver un domaine', href: appUrl({ mode: 'domaine' }) }]
    },
    vps: {
      label: 'Serveur VPS',
      question: 'Combien coûte un serveur VPS ?',
      reponse: () => `Un serveur à vous, installé et sécurisé par Minta Services, avec aaPanel :\n\n${lignes(catalogue.vps)}`,
      actions: () => [{ label: 'Commander un VPS', href: appUrl({ mode: 'vps' }) }]
    },
    affiliation: {
      label: 'Programme d’affiliation',
      question: 'Comment marche le programme d’affiliation ?',
      reponse: () => 'Gagnez de l\'argent en recommandant Minta Services :\n\n1. Créez votre compte Mande-IA gratuit, puis touchez **Obtenir mon lien**.\n2. Partagez votre lien : toute personne qui crée son compte dans les **30 jours** devient votre filleul.\n3. Vous recevez **15 % de ses achats pendant 12 mois** : Mande-IA Pro, domaines, hébergement, VPS et e-mails.\n\nMinta Services vous paie chaque mois sur Orange Money, Moov ou Wave.',
      actions: () => [{ label: 'Obtenir mon lien', href: appUrl({ mode: 'affiliation' }) }]
    },
    pro: {
      label: 'Mande-IA Pro',
      question: 'Que donne Mande-IA Pro ?',
      reponse: () => 'Le plan gratuit donne **5 questions par jour** et 1 site. **Mande-IA Pro** donne jusqu\'à 100 questions par jour, jusqu\'à 10 sites sans la mention « Créé avec Mande-IA », et des minutes d\'appel vocal :\n\n- **Pro Semaine** : 1 000 FCFA\n- **Pro Mois** : 3 000 FCFA\n- **Pro 3 mois** : 8 000 FCFA',
      actions: () => [{ label: 'Passer à Pro', href: appUrl() }]
    },
    academy: {
      label: 'Formation',
      question: 'Parlez-moi de Minta Academy.',
      reponse: () => 'Minta Academy, en direct sur Google Meet avec le Professeur Minta :\n\n- **Formation tech** : 12 séances du 11 au 28 janvier 2027, du lundi au jeudi de 18 h à 20 h. Domaine, serveur, aaPanel, Node.js, IA locale, Claude et Claude Code. **75 000 FCFA**, 50 000 FCFA pour les étudiants. 15 places.\n- **Practical English** : 3 mois d\'anglais parlé, **15 000 FCFA par mois**.',
      actions: () => [{ label: 'Formation tech', href: 'https://mintaservices.com/academy/bamako.html' }, { label: 'Practical English', href: 'https://mintaservices.com/academy/anglais.html' }]
    }
  };
  const PUCES = ['site', 'prix', 'email', 'affiliation', 'pro', 'vps', 'academy'];

  const icon = (name) => ({
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    speak: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>'
  })[name];
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon(name)}</svg>`;

  const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const inline = (text) => escapeHtml(text)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  const markdown = (source) => {
    const out = [];
    let list = null;
    const flush = () => { if (list) { out.push(`</${list}>`); list = null; } };
    for (const raw of String(source).replace(/\r\n/g, '\n').split('\n')) {
      const line = raw.trimEnd();
      const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
      const number = line.match(/^\s*\d+[.)]\s+(.*)$/);
      const heading = line.match(/^#{1,4}\s+(.*)$/);
      if (bullet || number) {
        const type = bullet ? 'ul' : 'ol';
        if (list !== type) { flush(); out.push(`<${type}>`); list = type; }
        out.push(`<li>${inline((bullet || number)[1])}</li>`);
      } else if (heading) { flush(); out.push(`<p class="mia-h">${inline(heading[1])}</p>`); }
      else if (!line.trim()) flush();
      else { flush(); out.push(`<p>${inline(line)}</p>`); }
    }
    flush();
    return out.join('');
  };
  const plain = (text) => String(text).replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)').replace(/^#+\s*/gm, '');

  const root = document.createElement('div');
  root.className = 'mia-root';
  root.innerHTML = `
<div class="mia-teaser" hidden><button class="mia-teaser-close" type="button" aria-label="Fermer">${svg('close')}</button><p><strong>I ni ce !</strong> Je suis Mande-IA. Je peux créer votre site, ou vous répondre sur nos prix, les e-mails pro et l'affiliation.</p></div>
<button class="mia-launch" type="button" aria-expanded="false" aria-controls="mia-panel" aria-label="Discuter avec Mande-IA">
  <span class="mia-launch-ring" aria-hidden="true"></span>
  <img src="${LOGO}" alt="" width="40" height="40">
  <span class="mia-launch-x" aria-hidden="true">${svg('close')}</span>
  <span class="mia-badge" aria-hidden="true">1</span>
</button>
<section class="mia-panel" id="mia-panel" role="dialog" aria-modal="false" aria-label="Discussion avec Mande-IA" hidden>
  <header class="mia-head">
    <span class="mia-avatar"><img src="${LOGO}" alt="" width="40" height="40"><i aria-hidden="true"></i></span>
    <div class="mia-title"><strong>Mande-IA</strong><span class="mia-status" aria-live="polite">En ligne · répond en direct</span></div>
    <a class="mia-icon" href="${appUrl({ action: 'parler' })}" target="_blank" rel="noopener" title="Appel vocal avec Mande-IA" aria-label="Appel vocal avec Mande-IA">${svg('phone')}</a>
    <a class="mia-icon" href="${appUrl()}" target="_blank" rel="noopener" title="Ouvrir Mande-IA en grand" aria-label="Ouvrir Mande-IA en grand">${svg('open')}</a>
    <button class="mia-icon mia-reset" type="button" title="Nouvelle discussion" aria-label="Nouvelle discussion">${svg('reset')}</button>
    <button class="mia-icon mia-close" type="button" aria-label="Fermer">${svg('close')}</button>
  </header>
  <div class="mia-log" role="log" aria-live="polite" aria-relevant="additions"></div>
  <div class="mia-chips" role="group" aria-label="Questions rapides"></div>
  <form class="mia-form">
    <label class="mia-sr" for="mia-input">Votre message</label>
    <textarea id="mia-input" rows="1" maxlength="1500" placeholder="Écrivez votre question…" enterkeyhint="send"></textarea>
    <button class="mia-mic" type="button" aria-label="Dicter" hidden>${svg('mic')}</button>
    <button class="mia-send" type="submit" aria-label="Envoyer">${svg('send')}</button>
  </form>
  <p class="mia-foot">5 questions gratuites par jour · <a href="${appUrl()}" target="_blank" rel="noopener">ia.mintaservices.com</a></p>
</section>`;

  const $ = (sel) => root.querySelector(sel);
  const launch = $('.mia-launch');
  const panel = $('.mia-panel');
  const log = $('.mia-log');
  const chips = $('.mia-chips');
  const form = $('.mia-form');
  const input = $('#mia-input');
  const send = $('.mia-send');
  const mic = $('.mia-mic');
  const status = $('.mia-status');
  const teaser = $('.mia-teaser');

  const saved = session.get();
  const state = { messages: saved?.messages || [], attente: saved?.attente || '', busy: false, controller: null, opened: Boolean(saved?.opened) };
  const save = () => session.set({ messages: state.messages.slice(-30), attente: state.attente, opened: state.opened });
  const STATUS_IDLE = 'En ligne · répond en direct';
  const setStatus = (text, live = false) => { status.textContent = text; status.classList.toggle('is-live', live); };

  const actionsFor = (text) => {
    const t = text.toLowerCase();
    const list = [];
    if (/site/.test(t)) list.push({ label: 'Créer mon site', topic: 'site' });
    if (/domaine|\.com|\.ml/.test(t)) list.push({ label: 'Réserver un domaine', href: appUrl({ mode: 'domaine' }) });
    if (/e-?mail|gmail|workspace/.test(t)) list.push({ label: 'E-mails pro', href: appUrl({ mode: 'email' }) });
    if (/affili|parrain|commission/.test(t)) list.push({ label: 'Obtenir mon lien', href: appUrl({ mode: 'affiliation' }) });
    if (/vps|serveur/.test(t)) list.push({ label: 'Commander un VPS', href: appUrl({ mode: 'vps' }) });
    if (/formation|academy|anglais|english/.test(t)) list.push({ label: 'Minta Academy', href: 'https://mintaservices.com/academy/' });
    return list.slice(0, 3);
  };

  const ctaHtml = (actions = []) => actions.length ? `<div class="mia-cta">${actions.map((a) => a.href
    ? `<a href="${escapeHtml(a.href)}" target="_blank" rel="noopener">${escapeHtml(a.label)}</a>`
    : `<button type="button" data-topic="${escapeHtml(a.topic)}">${escapeHtml(a.label)}</button>`).join('')}</div>` : '';

  const toolsHtml = () => `<div class="mia-tools">
    <button type="button" data-tool="copy" aria-label="Copier la réponse" title="Copier">${svg('copy')}</button>
    <button type="button" data-tool="share" aria-label="Partager la réponse" title="Partager">${svg('share')}</button>
    <button type="button" data-tool="speak" aria-label="Écouter la réponse" title="Écouter"${'speechSynthesis' in window ? '' : ' hidden'}>${svg('speak')}</button>
  </div>`;

  const bubble = (message, index) => {
    const row = document.createElement('div');
    row.className = `mia-msg mia-${message.role}`;
    row.dataset.index = String(index);
    if (message.role === 'user') row.innerHTML = `<div class="mia-bubble">${escapeHtml(message.content)}</div>`;
    else row.innerHTML = `<img class="mia-mini" src="${LOGO}" alt="" width="28" height="28"><div class="mia-col"><div class="mia-bubble${message.error ? ' is-error' : ''}">${markdown(message.content)}</div>${ctaHtml(message.actions)}${message.error || !message.content ? '' : toolsHtml()}</div>`;
    return row;
  };

  const scrollDown = (force = false) => {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140;
    if (force || near) log.scrollTop = log.scrollHeight;
  };

  const welcome = () => ({ role: 'assistant', content: '**I ni ce !** Je suis Mande-IA, l\'assistant de Minta Services. Je réponds en bambara, en français et en anglais.\n\nJe peux **créer votre site** en quelques minutes, ou vous renseigner sur nos **prix**, les **e-mails professionnels** et le **programme d\'affiliation**. Que voulez-vous faire ?', local: true });

  const render = () => {
    if (!state.messages.length) state.messages.push(welcome());
    log.replaceChildren(...state.messages.map(bubble));
    tagLinks(log);
    renderChips();
    scrollDown(true);
  };

  const renderChips = () => {
    chips.innerHTML = PUCES.map((key) => `<button type="button" data-topic="${key}">${escapeHtml(SUJETS[key].label)}</button>`).join('');
  };

  const push = (message) => {
    state.messages.push(message);
    const row = bubble(message, state.messages.length - 1);
    log.append(row);
    tagLinks(row);
    save();
    scrollDown(true);
    return row;
  };

  const updateRow = (row, message, streaming) => {
    const target = row.querySelector('.mia-bubble');
    target.innerHTML = markdown(message.content) + (streaming ? '<span class="mia-caret" aria-hidden="true"></span>' : '');
    if (!streaming) {
      const col = row.querySelector('.mia-col');
      col.querySelectorAll('.mia-cta, .mia-tools').forEach((n) => n.remove());
      target.classList.toggle('is-error', Boolean(message.error));
      col.insertAdjacentHTML('beforeend', ctaHtml(message.actions) + (message.error || !message.content ? '' : toolsHtml()));
      tagLinks(row);
    }
    scrollDown();
  };

  const typing = () => {
    const row = document.createElement('div');
    row.className = 'mia-msg mia-assistant mia-typing';
    row.innerHTML = `<img class="mia-mini" src="${LOGO}" alt="" width="28" height="28"><div class="mia-bubble"><span></span><span></span><span></span></div>`;
    log.append(row);
    scrollDown(true);
    return row;
  };

  const lock = (busy) => {
    state.busy = busy;
    send.classList.toggle('is-stop', busy);
    send.setAttribute('aria-label', busy ? 'Arrêter' : 'Envoyer');
    send.innerHTML = busy ? '<span class="mia-stop" aria-hidden="true"></span>' : svg('send');
  };

  const typewrite = async (text, actions) => {
    lock(true);
    setStatus('Mande-IA écrit…', true);
    const wait = typing();
    await new Promise((r) => setTimeout(r, calme ? 0 : 380));
    wait.remove();
    const message = { role: 'assistant', content: '', actions: [], local: true };
    const row = push(message);
    const tokens = text.match(/\S+\s*|\s+/g) || [];
    let frame = 0;
    for (const token of tokens) {
      if (!state.busy) break;
      message.content += token;
      if (!calme && ++frame % 2 === 0) { updateRow(row, message, true); await new Promise((r) => setTimeout(r, 18)); }
    }
    message.content = text;
    message.actions = actions || [];
    updateRow(row, message, false);
    save();
    lock(false);
    setStatus(STATUS_IDLE);
  };

  const history = () => state.messages
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.error && m.content && !(m.local && m === state.messages[0]))
    .slice(-12)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 8000) }));

  async function* sse(response) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let cut;
      while ((cut = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, cut);
        buffer = buffer.slice(cut + 2);
        const data = block.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n');
        if (!data) continue;
        try { yield JSON.parse(data); } catch {}
      }
    }
  }

  const ask = async (question) => {
    lock(true);
    setStatus('Mande-IA réfléchit…', true);
    const wait = typing();
    const message = { role: 'assistant', content: '', actions: [] };
    let row = null;
    let pending = false;
    const paint = () => { pending = false; if (row) updateRow(row, message, true); };
    const controller = new AbortController();
    state.controller = controller;
    try {
      const body = new FormData();
      body.append('messages', JSON.stringify(history()));
      body.append('language', 'auto');
      const response = await fetch(`${API}/api/ai/stream`, { method: 'POST', body, credentials: 'include', signal: controller.signal });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        throw Object.assign(new Error(data.error || 'Mande-IA ne répond pas pour le moment.'), { status: response.status });
      }
      for await (const event of sse(response)) {
        if (event.type === 'delta' && event.text) {
          if (!row) { wait.remove(); row = push(message); setStatus('Mande-IA écrit…', true); }
          message.content += event.text;
          if (!pending) { pending = true; requestAnimationFrame(paint); }
        } else if (event.type === 'error') {
          throw Object.assign(new Error(event.error || 'La connexion a été interrompue.'), { status: 502 });
        }
      }
      if (!message.content.trim()) throw new Error('Mande-IA n’a pas pu répondre. Reformulez votre question.');
      message.actions = actionsFor(`${question} ${message.content}`);
    } catch (error) {
      wait.remove();
      if (error.name === 'AbortError') {
        if (!row) { if (state.controller === controller) { state.controller = null; lock(false); setStatus(STATUS_IDLE); } return; }
      } else {
        const limite = error.status === 429;
        const text = limite
          ? `${error.message || 'Vous avez utilisé vos questions gratuites du jour.'}\n\nCréez votre compte gratuit sur Mande-IA ou passez à Pro pour continuer.`
          : `${message.content ? `${message.content}\n\n` : ''}${error.status ? error.message : 'Je n’arrive pas à joindre Mande-IA depuis cette page.'} Vous pouvez continuer directement dans l'application.`;
        message.content = text;
        message.error = !limite && !row;
        message.actions = limite
          ? [{ label: 'Continuer sur Mande-IA', href: appUrl() }, { label: 'Passer à Pro', href: appUrl() }]
          : [{ label: 'Ouvrir Mande-IA', href: appUrl() }, { label: 'WhatsApp', href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(question)}` }];
        if (!row) row = push(message);
      }
    }
    if (row) updateRow(row, message, false);
    save();
    if (state.controller !== controller) return;
    state.controller = null;
    lock(false);
    setStatus(STATUS_IDLE);
  };

  const sitePrompt = (description) => {
    const href = appUrl({ mode: 'site', texte: `Crée mon site : ${description}` });
    return typewrite(`Parfait, j'ai votre description. Touchez **Créer mon site avec Mande-IA** : la demande est déjà écrite pour vous. Connectez-vous avec Google ou votre e-mail (c'est gratuit), et votre site est en ligne en quelques minutes sur **nom.mintaservices.com**.\n\nVous pourrez ensuite le modifier en écrivant, par exemple « mets mes prix » ou « change les couleurs en vert ».`, [{ label: 'Créer mon site avec Mande-IA', href }, { label: 'Voir les prix', topic: 'prix' }]);
  };

  const submit = (text) => {
    const question = String(text || '').trim();
    if (!question || state.busy) return;
    push({ role: 'user', content: question });
    input.value = '';
    autosize();
    if (state.attente === 'site') { state.attente = ''; save(); sitePrompt(question); return; }
    ask(question);
  };

  const topic = (key) => {
    const sujet = SUJETS[key];
    if (!sujet || state.busy) return;
    loadCatalogue();
    push({ role: 'user', content: sujet.question, local: true });
    state.attente = sujet.attente || '';
    save();
    typewrite(sujet.reponse(), sujet.actions ? sujet.actions() : []).then(() => { if (sujet.attente) input.focus(); });
  };

  const autosize = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; };

  const open = (key) => {
    hideTeaser();
    if (panel.hidden) {
      panel.hidden = false;
      requestAnimationFrame(() => root.classList.add('is-open'));
      launch.setAttribute('aria-expanded', 'true');
      launch.setAttribute('aria-label', 'Fermer la discussion');
      state.opened = true;
      save();
      render();
      loadCatalogue();
    }
    if (key && SUJETS[key]) topic(key);
    else if (matchMedia('(min-width: 640px)').matches) input.focus();
  };
  const close = () => {
    root.classList.remove('is-open');
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-label', 'Discuter avec Mande-IA');
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setTimeout(() => { if (!root.classList.contains('is-open')) panel.hidden = true; }, calme ? 0 : 260);
    launch.focus();
  };

  const hideTeaser = () => { teaser.hidden = true; root.classList.add('is-seen'); try { sessionStorage.setItem(`${STORE}-vu`, '1'); } catch {} };

  launch.addEventListener('click', () => (panel.hidden ? open() : close()));
  $('.mia-close').addEventListener('click', close);
  $('.mia-teaser-close').addEventListener('click', hideTeaser);
  teaser.querySelector('p').addEventListener('click', () => open());
  $('.mia-reset').addEventListener('click', () => {
    if (state.controller) state.controller.abort();
    state.busy = false;
    state.messages = [];
    state.attente = '';
    save();
    render();
    lock(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.busy) { if (state.controller) state.controller.abort(); state.busy = false; return; }
    submit(input.value);
  });
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });

  root.addEventListener('click', async (e) => {
    const chip = e.target.closest('[data-topic]');
    if (chip) { topic(chip.dataset.topic); return; }
    const tool = e.target.closest('[data-tool]');
    if (!tool) return;
    const row = tool.closest('.mia-msg');
    const message = state.messages[Number(row?.dataset.index)];
    if (!message) return;
    const text = plain(message.content);
    if (tool.dataset.tool === 'copy') {
      try { await navigator.clipboard.writeText(text); } catch { const t = Object.assign(document.createElement('textarea'), { value: text }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
      tool.innerHTML = svg('check');
      tool.classList.add('is-done');
      setTimeout(() => { tool.innerHTML = svg('copy'); tool.classList.remove('is-done'); }, 1600);
    } else if (tool.dataset.tool === 'share') {
      const shared = `${text}\n\n— Mande-IA, ${appUrl()}`;
      if (navigator.share) { try { await navigator.share({ title: 'Mande-IA', text: shared }); } catch {} }
      else window.open(`https://wa.me/?text=${encodeURIComponent(shared)}`, '_blank', 'noopener');
    } else if (tool.dataset.tool === 'speak') {
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); root.querySelectorAll('[data-tool="speak"].is-on').forEach((b) => b.classList.remove('is-on')); return; }
      const voice = new SpeechSynthesisUtterance(text);
      voice.lang = /\b(the|and|you|your|is)\b/i.test(text) && !/\b(le|la|les|vous|est)\b/i.test(text) ? 'en-US' : 'fr-FR';
      voice.rate = 1.02;
      tool.classList.add('is-on');
      setStatus('Mande-IA parle…', true);
      voice.onend = voice.onerror = () => { tool.classList.remove('is-on'); setStatus(STATUS_IDLE); };
      speechSynthesis.speak(voice);
    }
  });

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Recognition) {
    mic.hidden = false;
    let rec = null;
    mic.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new Recognition();
      rec.lang = 'fr-FR';
      rec.interimResults = true;
      const start = input.value ? `${input.value.trim()} ` : '';
      rec.onresult = (e) => { input.value = start + [...e.results].map((r) => r[0].transcript).join(' '); autosize(); };
      rec.onend = () => { rec = null; mic.classList.remove('is-on'); setStatus(STATUS_IDLE); input.focus(); };
      rec.onerror = () => rec && rec.stop();
      mic.classList.add('is-on');
      setStatus('Écoute en cours…', true);
      rec.start();
    });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-mande-ia]');
    if (!trigger || root.contains(trigger)) return;
    e.preventDefault();
    open(trigger.dataset.mandeIa || '');
  });

  const mount = () => {
    document.body.append(root);
    tagLinks();
    if (document.querySelector('[data-prix]')) loadCatalogue();
    if (state.opened && state.messages.length > 1) root.classList.add('is-seen');
    let vu = false;
    try { vu = sessionStorage.getItem(`${STORE}-vu`) === '1'; } catch {}
    if (!vu) setTimeout(() => {
      if (!panel.hidden || root.classList.contains('is-seen')) return;
      teaser.hidden = false;
      setTimeout(() => { teaser.hidden = true; }, 14000);
    }, 4500);
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  window.MandeIA = { open, close, ask: (text) => { open(); submit(text); }, appUrl, ref: () => ref };
})();
