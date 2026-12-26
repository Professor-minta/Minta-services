<div align="center">

<a href="https://mintaservices.com"><img src="assets/readme/banniere.svg" width="100%" alt="Minta Services : serveurs, cloud et intelligence artificielle"></a>

### Minta Services · African Technology Solution

*Serveurs, sites web, domaines, e-mails pro et intelligence artificielle, installés et suivis pour vous.*

<a href="https://mintaservices.com"><img src="https://img.shields.io/badge/mintaservices.com-ffb700?style=for-the-badge&labelColor=07090f" alt="mintaservices.com"></a>
<a href="https://wa.me/22377295259"><img src="https://img.shields.io/badge/WhatsApp_+223_77_29_52_59-25D366?style=for-the-badge&logo=whatsapp&logoColor=white&labelColor=07090f" alt="WhatsApp"></a>
<a href="mailto:contact@mintaservices.com"><img src="https://img.shields.io/badge/contact@mintaservices.com-00e5ff?style=for-the-badge&labelColor=07090f" alt="E-mail"></a>
<a href="https://ia.mintaservices.com"><img src="https://img.shields.io/badge/Essayer_Mande--IA-a78bfa?style=for-the-badge&labelColor=07090f" alt="Mande-IA"></a>
<a href="https://mintaservices.com/academy/"><img src="https://img.shields.io/badge/Minta_Academy-e8953a?style=for-the-badge&labelColor=07090f" alt="Minta Academy"></a>

</div>

## ✦ Nos services

<table>
<tr>
<td width="50%"><a href="https://mintaservices.com/#aapanel"><img src="assets/readme/carte-aapanel.svg" width="100%" alt="aaPanel : serveur géré"></a></td>
<td width="50%"><a href="https://mintaservices.com/#x-ui"><img src="assets/readme/carte-3xui.svg" width="100%" alt="3X-UI : réseau privé"></a></td>
</tr>
<tr>
<td><a href="https://mintaservices.com/#services"><img src="assets/readme/carte-sites.svg" width="100%" alt="Sites web"></a></td>
<td><a href="https://mintaservices.com/#services"><img src="assets/readme/carte-domaines.svg" width="100%" alt="Domaines et e-mail pro"></a></td>
</tr>
<tr>
<td><a href="https://ia.mintaservices.com"><img src="assets/readme/carte-mande-ia.svg" width="100%" alt="Mande-IA"></a></td>
<td><a href="https://mintaservices.com/academy/"><img src="assets/readme/carte-academy.svg" width="100%" alt="Minta Academy"></a></td>
</tr>
<tr>
<td><a href="https://mintaservices.com/entrepreneuriat/"><img src="assets/readme/carte-entrepreneuriat.svg" width="100%" alt="Minta Entrepreneurship"></a></td>
<td><a href="https://data.mintaservices.com"><img src="assets/readme/carte-data.svg" width="100%" alt="Data-Collections"></a></td>
</tr>
</table>

<a href="https://mintaservices.com/#serveurs"><img src="assets/readme/serveurs.svg" width="100%" alt="Serveurs VPS dès 6 000 FCFA par mois"></a>

## ✦ Nos marques et contacts

| Marque | Adresse | E-mail |
|---|---|---|
| Minta Services | [mintaservices.com](https://mintaservices.com) | contact@mintaservices.com |
| Mande-IA | [ia.mintaservices.com](https://ia.mintaservices.com) | ia@mintaservices.com |
| Minta Academy | [mintaservices.com/academy](https://mintaservices.com/academy/) | academy@mintaservices.com |
| Data-Collections | [data.mintaservices.com](https://data.mintaservices.com) | data@mintaservices.com |
| Minta Entrepreneurship | [mintaservices.com/entrepreneuriat](https://mintaservices.com/entrepreneuriat/) | entrepreneuriat@mintaservices.com |

Investisseurs, programmes et développeurs : issa@mintaservices.com.

## ✦ Ce dépôt

Le dossier `site/` contient tout ce qui va dans le dossier du site sur le serveur : la page d'accueil, les styles, le script et les logos de chaque marque (`site/assets/logos/`). Les images de cette page sont dans `assets/readme/` : pour changer un texte ou un prix, modifie `outils/generer-readme.py`, puis lance `python3 outils/generer-readme.py`.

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
