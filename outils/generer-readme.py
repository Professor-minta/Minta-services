from pathlib import Path

from visuels_base import (
    BLEU, BORD, CARTE, CYAN, DOUX, FOND, MONO, OR, ORANGE, ROSE, SANS, SERIF, TEAL, TEXTE, VERT, VIOLET,
    baies, barres, carte, esc, fond_banniere, icone, logo_data, puces, svg, STYLE_BARRES,
)

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "assets" / "readme"
LOGO = RACINE / "site" / "assets" / "images" / "logo-minta-horizontal.webp"


def ecran(x, y, w, h):
    c = [
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="#0b1220" stroke="{BLEU}" stroke-opacity="0.5" stroke-width="2"/>',
        f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="18" fill="#111a2c"/>',
        f'<rect x="{x}" y="{y + 20}" width="{w}" height="18" fill="#111a2c"/>',
    ]
    for i, col in enumerate(("#ff5f57", "#febc2e", "#28c840")):
        c.append(f'<circle cx="{x + 24 + i * 18}" cy="{y + 19}" r="5.5" fill="{col}"/>')
    c.append(f'<rect x="{x + 92}" y="{y + 9}" width="{w - 120}" height="20" rx="10" fill="#0b1220"/>')
    c.append(f'<text x="{x + 108}" y="{y + 24}" font-family="{MONO}" font-size="13" fill="{DOUX}">https://mintaservices.com</text>')
    hy = y + 38
    c.append(f'<rect x="{x}" y="{hy}" width="{w}" height="112" fill="#0f2557"/>')
    c.append(f'<text x="{x + 24}" y="{hy + 34}" font-family="{MONO}" font-size="11" letter-spacing="2" fill="#fdba74">SERVEURS · CLOUD · IA</text>')
    c.append(f'<text x="{x + 24}" y="{hy + 64}" font-family="{SERIF}" font-size="22" fill="#ffffff">Vos outils en ligne,</text>')
    c.append(f'<text x="{x + 24}" y="{hy + 90}" font-family="{SERIF}" font-size="22" font-style="italic" fill="{OR}">prêts à servir.</text>')
    c.append(f'<rect x="{x + w - 150}" y="{hy + 66}" width="126" height="30" rx="15" fill="#f28c28"/>')
    c.append(f'<text x="{x + w - 87}" y="{hy + 86}" text-anchor="middle" font-family="{SANS}" font-size="13" font-weight="700" fill="#1a1205">Demander un devis</text>')
    tuiles = [
        ("aaPanel", "Serveurs gérés", TEAL, "panneau"),
        ("3X-UI", "Réseau privé", VIOLET, "bouclier"),
        ("Sites web", "Domaine et HTTPS", ORANGE, "site"),
        ("Mande-IA", "IA en bambara", CYAN, "onde"),
        ("E-mail pro", "@votre-entreprise", BLEU, "mail"),
        ("Academy", "Formation tech", OR, "academie"),
    ]
    tw, th, gx = (w - 24 * 2 - 14 * 2) / 3, 88, 14
    for i, (t, st, col, ic) in enumerate(tuiles):
        tx = x + 24 + (i % 3) * (tw + gx)
        ty = hy + 124 + (i // 3) * (th + 12)
        c.append(f'<rect x="{tx:.1f}" y="{ty}" width="{tw:.1f}" height="{th}" rx="12" fill="{CARTE}" stroke="{col}" stroke-opacity="0.4"/>')
        c.append(icone(tx + 12, ty + 12, ic, col, 30))
        c.append(f'<text x="{tx + 52:.1f}" y="{ty + 32}" font-family="{SANS}" font-size="15" font-weight="700" fill="{TEXTE}">{esc(t)}</text>')
        c.append(f'<text x="{tx + 12:.1f}" y="{ty + 68}" font-family="{SANS}" font-size="13" fill="{DOUX}">{esc(st)}</text>')
    c.append(f'<rect x="{x + w / 2 - 70}" y="{y + h + 2}" width="140" height="16" fill="#1c2433"/>')
    c.append(f'<rect x="{x + w / 2 - 90}" y="{y + h + 18}" width="180" height="8" rx="4" fill="#1c2433"/>')
    return "".join(c)


def banniere():
    w, h = 1280, 520
    defs, corps = fond_banniere(w, h)
    corps += [
        f'<image x="56" y="46" width="301" height="50" href="{logo_data(LOGO, "image/webp")}"/>',
        barres(56, 160, OR, n=6, largeur=5, ecart=4, hmax=22),
        f'<text x="118" y="158" font-family="{MONO}" font-size="17" letter-spacing="4" fill="{DOUX}">SERVEURS · CLOUD · IA</text>',
        f'<text x="56" y="240" font-family="{SERIF}" font-size="58" fill="{TEXTE}">Votre entreprise en ligne,</text>',
        f'<text x="56" y="310" font-family="{SERIF}" font-size="58" font-style="italic" fill="url(#t)">sur des serveurs solides.</text>',
        f'<text x="56" y="362" font-family="{SANS}" font-size="22" fill="{DOUX}">aaPanel, 3X-UI, sites web, domaines, e-mails pro et Mande-IA.</text>',
        f'<text x="56" y="394" font-family="{SANS}" font-size="22" fill="{DOUX}">Installé, sécurisé et suivi par Minta Services.</text>',
        puces([("mintaservices.com", OR), ("WhatsApp +223 77 29 52 59", VERT), ("contact@mintaservices.com", CYAN)], 56, 440),
        ecran(720, 56, 512, 370),
    ]
    (SORTIE / "banniere.svg").write_text(svg(w, h, "".join(corps), defs), encoding="utf-8")


def salle():
    w, h = 1280, 300
    c = [f'<rect width="{w}" height="{h}" rx="26" fill="{FOND}" stroke="{BORD}" stroke-width="2"/>']
    c.append(f'<text x="48" y="64" font-family="{MONO}" font-size="20" letter-spacing="4" fill="{DOUX}">NOS SERVEURS VPS</text>')
    c.append(f'<text x="48" y="112" font-family="{SERIF}" font-size="38" fill="{TEXTE}">Un VPS dès 6 000 FCFA par mois.</text>')
    c.append(f'<text x="48" y="152" font-family="{SANS}" font-size="21" fill="{DOUX}">Installation, HTTPS, sauvegardes et suivi :</text>')
    c.append(f'<text x="48" y="182" font-family="{SANS}" font-size="21" fill="{DOUX}">vous gérez votre activité, nous gérons le serveur.</text>')
    stats = [("1 Go", "6 000 FCFA"), ("2 Go", "11 000 FCFA"), ("4 Go", "20 000 FCFA")]
    for i, (ram, prix) in enumerate(stats):
        x = 48 + i * 196
        c.append(f'<rect x="{x}" y="212" width="180" height="62" rx="14" fill="{CARTE}" stroke="{TEAL}" stroke-opacity="0.45"/>')
        c.append(f'<text x="{x + 18}" y="238" font-family="{MONO}" font-size="16" font-weight="700" fill="{TEAL}">VPS {ram}</text>')
        c.append(f'<text x="{x + 18}" y="262" font-family="{SANS}" font-size="16" fill="{TEXTE}">{prix} / mois</text>')
    c.append(baies(760, 36, n=5, lignes=8))
    (SORTIE / "serveurs.svg").write_text(svg(w, h, "".join(c), "", STYLE_BARRES), encoding="utf-8")


def cartes():
    carte(SORTIE, "carte-aapanel", "AAPANEL", ["Votre serveur géré à la souris :", "sites, bases, HTTPS, sauvegardes."], TEAL, "panneau", badge="VPS")
    carte(SORTIE, "carte-3xui", "3X-UI · RÉSEAU PRIVÉ", ["Accès chiffré pour vos équipes", "et vos outils internes."], VIOLET, "bouclier", badge="SUR DEVIS")
    carte(SORTIE, "carte-sites", "SITES WEB", ["Site vitrine rapide sur mobile,", "maquette avant de payer."], ORANGE, "site")
    carte(SORTIE, "carte-domaines", "DOMAINES ET E-MAIL PRO", [".com 12 500 FCFA par an,", "e-mail pro dès 6 000 FCFA par an."], BLEU, "globe")
    carte(SORTIE, "carte-mande-ia", "MANDE-IA", ["L'IA qui parle bambara,", "français et anglais."], CYAN, "onde", badge="IA")
    carte(SORTIE, "carte-academy", "MINTA ACADEMY", ["Formation tech en présentiel,", "100 % pratique."], OR, "academie", badge="2027")
    carte(SORTIE, "carte-entrepreneuriat", "ENTREPRENEURIAT", ["7 stratégies pour passer", "de l'idée au premier client."], ROSE, "fusee")
    carte(SORTIE, "carte-data", "DATA-COLLECTIONS", ["Des voix et des textes en bambara", "pour faire grandir Mande-IA."], VERT, "onde")


if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    banniere()
    salle()
    cartes()
