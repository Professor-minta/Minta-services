(() => {
  // Identifiant du Pixel Meta (Gestionnaire d'événements > Sources de données). Laisser vide pour désactiver.
  const PIXEL_ID = '1153082310797844';
  window.mintaPixel = () => {};
  if (!/^\d{10,20}$/.test(PIXEL_ID)) return;
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
  window.mintaPixel = (evenement, donnees) => { try { window.fbq('track', evenement, donnees || {}); } catch {} };
  const offre = document.body?.dataset.offre;
  if (offre) window.mintaPixel('ViewContent', { content_name: offre, currency: 'XOF', value: Number(document.body.dataset.prix || 0) });
})();
