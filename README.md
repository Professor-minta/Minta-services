# Minta Services : mintaservices.com

Site principal de **Minta Services**, African Technology Solution (Missira, Ségou, Mali).

Le dossier `site/` contient tout ce qui va dans le dossier du site sur le serveur : la page d'accueil, les styles, le script et les logos de chaque marque.

| Marque | Logo | Adresse | E-mail |
|---|---|---|---|
| Minta Services | `site/assets/logos/minta-services.webp` | mintaservices.com | contact@mintaservices.com |
| Mande-IA | `site/assets/logos/mande-ia.webp` | ia.mintaservices.com | ia@mintaservices.com |
| Minta Academy | `site/assets/logos/minta-academy.webp` | mintaservices.com/academy | academy@mintaservices.com |
| Data-Collections | `site/assets/logos/data-collections.webp` | data.mintaservices.com | data@mintaservices.com |
| Minta Entrepreneurship | `site/assets/logos/entrepreneurship.webp` | mintaservices.com/entrepreneuriat | entrepreneuriat@mintaservices.com |

Fondateur : Professeur Issa Minta, contact@mintaservices.com.

## Mettre le site en ligne (aaPanel)

Dans le **Terminal** d'aaPanel. La première commande garde une copie des anciennes pages, hors du site.

```bash
cd /www/wwwroot/mintaservices.com
mkdir -p /root/sauvegarde-site && cp -n index.html academy.html paiement.html video.html /root/sauvegarde-site/ 2>/dev/null
cd /www/wwwroot && git clone https://github.com/Professor-minta/minta-services.git minta-services-site
cp -a minta-services-site/site/. /www/wwwroot/mintaservices.com/
```

Seuls `index.html`, `entrepreneuriat/` et le dossier `assets/` sont remplacés ou ajoutés. Le cours `academy/` et les autres fichiers restent en place.

L'ancienne page `entrepreneurship.html` renvoie vers la nouvelle :

```bash
cd /www/wwwroot/mintaservices.com
cp -n entrepreneurship.html /root/sauvegarde-site/ 2>/dev/null
echo '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/entrepreneuriat/"><link rel="canonical" href="https://mintaservices.com/entrepreneuriat/"><a href="/entrepreneuriat/">Minta Entrepreneurship</a>' > entrepreneurship.html
```

Mettre à jour plus tard :

```bash
cd /www/wwwroot/minta-services-site && git pull && cp -a site/. /www/wwwroot/mintaservices.com/
```

## Ajouter une vidéo YouTube

Dans `site/index.html`, chaque vidéo a un attribut `data-youtube=""`. Mets-y l'identifiant de la vidéo : pour `https://www.youtube.com/watch?v=AbCdEfGhIjK`, c'est `AbCdEfGhIjK`. La vidéo se lance alors dans la page, et ne se charge qu'au clic, pour économiser les données mobiles. Sans identifiant, la vidéo reste cachée : la page ne montre que les vidéos qui existent vraiment.

## Les e-mails à créer

Dans aaPanel, **Mail Server**, vérifie que ces boîtes existent sur le domaine `mintaservices.com` : `contact`, `academy`, `ia`, `data` et `entrepreneuriat`. Une boîte qui n'existe pas renvoie les messages à l'expéditeur.

## La bulle Mande-IA et les offres

- `site/assets/js/mande-ia-bulle.js` et `site/assets/css/mande-ia-bulle.css` : la bulle Mande-IA en bas à droite (réponses en direct, mot par mot, depuis `ia.mintaservices.com/api/ai/stream`). Elle est aussi chargée par Minta Academy et Minta Entrepreneurship.
- Pour qu'elle réponde, Mande-IA doit autoriser ce site : variable `CORS_ORIGINS=https://mintaservices.com,https://www.mintaservices.com` (valeur par défaut) dans le `.env` de Mande-IA.
- Les prix de la section « Prix » sont relus dans le catalogue de Mande-IA (`connectors/catalogue.json`) à chaque visite : changer un prix là-bas suffit.
- Un lien `https://mintaservices.com/?ref=CODE` garde le code d'affiliation 30 jours et l'ajoute à tous les liens vers Mande-IA.
