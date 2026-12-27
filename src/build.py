#!/usr/bin/env python3
"""Build index.html (FR) and en.html (EN) from src/page.html.

Bilingual text is written inline as ⟪français‖english⟫.
Run from the repository root:  python3 src/build.py
"""
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

PAIR = re.compile(r"⟪(.*?)‖(.*?)⟫", re.S)


def pick(text, lang):
    return PAIR.sub(lambda m: m.group(1) if lang == "fr" else m.group(2), text)


# ── Sales challenge chart (CGR, 22–24 March) ──────────────────────────────
SALES = [  # name, share %, menus, total sales
    ("⟪Denis (moi)‖Denis (me)⟫", 38.1, 37, 97),
    ("Matthew*", 32.7, 17, 52),
    ("Iklima", 31.3, 56, 179),
    ("Moea", 26.5, 13, 49),
    ("Thibaut F.", 24.0, 25, 104),
    ("Lena", 19.6, 10, 51),
    ("Borne", 17.0, 69, 406),
    ("Kassandre", 14.9, 7, 47),
]


def chart():
    rows = []
    for i, (name, pct, menus, total) in enumerate(SALES):
        val = f"⟪{str(pct).rstrip('0').rstrip('.').replace('.', ',')} %‖{str(pct).rstrip('0').rstrip('.')}%⟫"
        tip = f"⟪{menus} menus sur {total} ventes‖{menus} menus out of {total} sales⟫"
        rows.append(
            f'<li class="bar{" is-me" if i == 0 else ""}" style="--v:{pct / 40:.4f}" tabindex="0" data-tip="{tip}">'
            f'<span class="bar__name">{name}</span><span class="bar__track"><i></i></span>'
            f'<span class="bar__val">{val}</span></li>'
        )
    return (
        '<figure class="chart" aria-label="⟪Classement du challenge de vente de menus‖Menu sales challenge ranking⟫">'
        '<figcaption class="chart__title mono">⟪Challenge de vente de menus · CGR · 22–24 mars‖Menu sales challenge · CGR · 22–24 March⟫</figcaption>'
        '<ol class="bars">' + "".join(rows) + "</ol>"
        '<p class="chart__note mono">⟪Part des menus dans les ventes · * manager, hors concours‖Share of menus in total sales · * manager, not competing⟫</p>'
        "</figure>"
    )


# ── Landscape photos ──────────────────────────────────────────────────────
PHOTOS = [  # file, place, alt
    ("novalja", "⟪Novalja, Croatie‖Novalja, Croatia⟫", "⟪Coucher de soleil sur la baie de Novalja‖Sunset over the bay in Novalja⟫"),
    ("paris", "Paris, France", "⟪Paris à l'heure bleue, avec la tour Eiffel‖Paris at blue hour, with the Eiffel Tower⟫"),
    ("francfort", "⟪Francfort, Allemagne‖Frankfurt, Germany⟫", "⟪Francfort de nuit, vue sur les gratte-ciel‖Frankfurt skyline at night⟫"),
    ("lac-blanc", "Lac Blanc, Alsace", "⟪Le Lac Blanc enneigé en hiver‖Lac Blanc under snow in winter⟫"),
    ("venise", "⟪Venise, Italie‖Venice, Italy⟫", "⟪Le Grand Canal de Venise en plein soleil‖The Grand Canal in Venice⟫"),
    ("kosovo", "Kosovo", "⟪Collines verdoyantes au Kosovo‖Green hills in Kosovo⟫"),
]


def shots():
    out = []
    for i, (f, place, alt) in enumerate(PHOTOS):
        out.append(
            f'<button class="shot" type="button" data-shot="{i}" data-src="assets/img/photos/{f}.webp" '
            f'data-place="{place}" data-alt="{alt}" data-cursor="⟪Voir‖View⟫">'
            f'<img src="assets/img/photos/{f}-thumb.webp" alt="{alt}" loading="lazy" draggable="false" />'
            f'<span class="shot__place mono"><b>{i + 1:02d}</b>{place}</span></button>'
        )
    return "\n          ".join(out)


# ── Project details (drawer content) ──────────────────────────────────────
DETAILS = {
    "meta": """
<p class="d__kicker mono">⟪Marketing digital · Groupimmo Colmar · 2026‖Digital marketing · Groupimmo Colmar · 2026⟫</p>
<h2 class="d__title">⟪Création et gestion complète d'une campagne Meta Ads‖Building and running a full Meta Ads campaign⟫</h2>
<div class="d__stats">
  <div><b>⟪7 204‖7,204⟫</b><span>impressions</span></div>
  <div><b>⟪4 563‖4,563⟫</b><span>⟪personnes touchées‖people reached⟫</span></div>
  <div><b>6</b><span>⟪leads qualifiés‖qualified leads⟫</span></div>
  <div><b>⟪5 j‖5 days⟫</b><span>⟪de diffusion‖of delivery⟫</span></div>
</div>
<p>⟪Lors de mon stage chez Groupimmo, j'ai eu l'opportunité de créer et piloter entièrement la première campagne publicitaire Meta Ads de l'entreprise.‖During my internship at Groupimmo, I created and fully managed the company's first Meta Ads campaign.⟫</p>
<p>⟪De la stratégie publicitaire jusqu'à la mise en ligne, j'ai réalisé l'intégralité du projet&nbsp;: conception de la campagne, ciblage de l'audience, création du contenu publicitaire et optimisation des performances.‖From ad strategy to launch, I handled the entire project: campaign design, audience targeting, ad creative and performance optimisation.⟫</p>
<p>⟪Grâce à cette stratégie, nous avons obtenu 6 leads qualifiés en quelques jours, un excellent résultat dans le secteur de l'immobilier.‖This strategy brought in 6 qualified leads within a few days, an excellent result in the real-estate sector.⟫</p>
<div class="d__gallery"><img src="assets/img/mkt-meta-ads.webp" alt="⟪Tableau de bord Meta Ads‖Meta Ads dashboard⟫" loading="lazy" /></div>
""",
    "ventes": """
<p class="d__kicker mono">⟪Vente · Performances · 2025 — 2026‖Sales · Performance · 2025 — 2026⟫</p>
<h2 class="d__title">⟪Des résultats qui parlent d'eux-mêmes‖Results that speak for themselves⟫</h2>
<div class="d__stats">
  <div><b>⟪41,98 %‖41.98%⟫</b><span>⟪taux de menu · 1<sup>er</sup>‖menu rate · 1<sup>st</sup>⟫</span></div>
  <div><b>⟪10,82 €‖€10.82⟫</b><span>⟪panier moyen · 1<sup>er</sup>‖average basket · 1<sup>st</sup>⟫</span></div>
  <div><b>⟪38,1 %‖38.1%⟫</b><span>⟪challenge menus · 1<sup>er</sup>‖menu challenge · 1<sup>st</sup>⟫</span></div>
  <div><b>⟪10 000 €+‖€10,000+⟫</b><span>⟪CA en une semaine‖revenue in one week⟫</span></div>
</div>
<div class="d__chart">{{chart}}</div>
<p><strong>CGR Colmar.</strong> ⟪Je me classe numéro 1 dans deux des trois catégories&nbsp;: le taux de vente de menus et le panier moyen.‖I rank first in two of the three categories: menu sales rate and average basket.⟫</p>
<p><strong>⟪Challenge de vente de menus.‖Menu sales challenge.⟫</strong> ⟪Du 22 au 24 mars, un concours a été organisé entre les vendeurs du cinéma. J'ai terminé premier avec 38,1 % de taux de vente de menus, devant l'ensemble de l'équipe, manager compris.‖From 22 to 24 March, a contest was held between the cinema's sales staff. I finished first with a 38.1% menu sales rate, ahead of the whole team, manager included.⟫</p>
<blockquote class="d__quote"><p>⟪« Voici les résultats des ventes des deux menus du 22 au 24 mars. Un grand bravo à Iklima et Denis pour leur excellent travail&nbsp;! »‖“Here are the sales results for the two menus from 22 to 24 March. Well done to Iklima and Denis for their excellent work!”⟫</p><cite class="mono">⟪Message de la direction du CGR Colmar‖Message from CGR Colmar management (translated)⟫</cite></blockquote>
<p><strong>Maisons du Monde.</strong> ⟪Vendeur durant l'été, j'ai renforcé mes compétences en conseil client, en mise en valeur des produits et en techniques de vente.‖As a summer sales associate, I strengthened my skills in customer advice, merchandising and sales techniques.⟫</p>
<p><strong>Conforama.</strong> ⟪Lors de ma meilleure semaine de stage, j'ai réalisé plus de 10 000 € de chiffre d'affaires.‖In my best week as an intern, I generated more than €10,000 in revenue.⟫</p>
<p class="d__sub mono">⟪Les tableaux d'origine‖The original tables⟫</p>
<div class="d__gallery d__gallery--3">
  <img src="assets/img/vente-cgr-kpi.webp" alt="⟪Classement des indicateurs de vente au CGR‖CGR sales indicator ranking⟫" loading="lazy" />
  <img src="assets/img/vente-cgr-menus.webp" alt="⟪Résultats des ventes de menus au CGR‖CGR menu sales results⟫" loading="lazy" />
  <img src="assets/img/vente-badge-mdm.webp" alt="⟪Badge vendeur Maisons du Monde‖Maisons du Monde sales badge⟫" loading="lazy" class="on-light" />
</div>
""",
    "lanmea": """
<p class="d__kicker mono">⟪Marketing · Analyse de marché · Challenge 24 h‖Marketing · Market analysis · 24-hour challenge⟫</p>
<h2 class="d__title">⟪Lanméa, des savons à base d'algues de sargasse‖Lanméa, soaps made from sargassum seaweed⟫</h2>
<p>⟪Ce projet s'inscrivait dans un challenge de groupe consistant à créer une entreprise en moins de 24 heures, autour d'un produit écologique et utile pour l'environnement.‖A group challenge: create a company in under 24 hours around an eco-friendly product that is useful for the environment.⟫</p>
<p>⟪Mon groupe et moi avons choisi de concevoir des savons à base d'algues de sargasse, nocives pour les écosystèmes marins lorsqu'elles prolifèrent.‖My team and I chose to design soaps made from sargassum, a seaweed that harms marine ecosystems when it proliferates.⟫</p>
<p>⟪J'ai élaboré et diffusé un questionnaire (115 répondants), puis réalisé les tableaux statistiques pour évaluer l'intérêt des consommateurs. Les résultats ont validé l'intérêt du produit.‖I designed and distributed a survey (115 respondents), then built the statistical tables to measure consumer interest. The results validated the product.⟫</p>
<p>⟪Points de vente identifiés, laboratoires de fabrication trouvés, étapes de commercialisation structurées&nbsp;: tout était prêt pour un lancement.‖Points of sale identified, manufacturing labs found, every commercialisation step mapped out: everything was set for launch.⟫</p>
<div class="d__gallery d__gallery--3">
  <img src="assets/img/mkt-lanmea.webp" alt="⟪Visuel des savons Lanméa‖Lanméa soap visual⟫" loading="lazy" class="on-light" />
  <img src="assets/img/mkt-etude-1.webp" alt="⟪Résultats de l'étude de marché (1)‖Market research results (1)⟫" loading="lazy" />
  <img src="assets/img/mkt-etude-2.webp" alt="⟪Résultats de l'étude de marché (2)‖Market research results (2)⟫" loading="lazy" />
</div>
""",
    "insta": """
<p class="d__kicker mono">⟪Communication · Réseaux sociaux · Stage‖Communication · Social media · Internship⟫</p>
<h2 class="d__title">⟪Deux publications Instagram‖Two Instagram posts⟫</h2>
<p><strong>⟪Colmar, la magie de Noël.‖Colmar, the magic of Christmas.⟫</strong> ⟪Une publication conçue pour mettre en avant le marché de Noël de Colmar&nbsp;: attractivité du contenu, choix des images et message percutant pour capter l'attention du public cible.‖A post showcasing the Colmar Christmas market: appealing content, image selection and a punchy message to catch the target audience's attention.⟫</p>
<p><strong>⟪Jeu concours.‖Giveaway.⟫</strong> ⟪Ma tutrice de stage, commerciale dans le secteur du Hohwald, a mis en place un partenariat avec une pizzeria locale&nbsp;: un bon cadeau et une bouteille de rosé à gagner. La pizzeria gagnait en visibilité et promouvait l'activité de ma tutrice auprès de ses clients.‖My internship supervisor, a sales agent in the Hohwald area, set up a partnership with a local pizzeria: a gift voucher and a bottle of rosé to win. The pizzeria gained visibility and promoted my supervisor's business to its customers.⟫</p>
<p>⟪Résultat&nbsp;: une vingtaine d'abonnés gagnés, un très bon résultat pour un compte récemment créé.‖Result: around twenty new followers, a very good outcome for a recently created account.⟫</p>
<div class="d__gallery d__gallery--2">
  <img src="assets/img/com-noel.webp" alt="⟪Post marché de Noël de Colmar‖Colmar Christmas market post⟫" loading="lazy" />
  <img src="assets/img/com-concours.webp" alt="⟪Post jeu concours‖Giveaway post⟫" loading="lazy" />
</div>
""",
    "eloquence": """
<p class="d__kicker mono">⟪Communication · Événementiel · BUT TC‖Communication · Events · University⟫</p>
<h2 class="d__title">⟪Les affiches du Concours d'éloquence‖Posters for the public speaking contest⟫</h2>
<p>⟪J'ai créé les affiches pour promouvoir un événement dont j'étais l'un des organisateurs, avec des visuels clairs, attractifs et informatifs.‖I created the posters to promote an event I co-organised, with clear, attractive and informative visuals.⟫</p>
<p>⟪Elles ont été diffusées sur les réseaux sociaux pour toucher une audience large et ciblée, et affichées dans l'université pour maximiser leur visibilité auprès des étudiants.‖They were shared on social media to reach a broad, targeted audience, and displayed around the university to maximise visibility among students.⟫</p>
<p>⟪J'y ai intégré un QR code pour faciliter l'accès aux informations et aux inscriptions.‖I added a QR code to make information and registration easy.⟫</p>
<div class="d__gallery d__gallery--poster"><img src="assets/img/com-eloquence-j1.webp" alt="⟪Affiche J-1 du Concours d'éloquence‖Public speaking contest reminder poster⟫" loading="lazy" /></div>
""",
}


def details():
    return "\n  ".join(
        f'<template data-detail-tpl="{k}">{v.strip()}</template>' for k, v in DETAILS.items()
    )


def build():
    tpl = (SRC / "page.html").read_text()
    v = time.strftime("%Y%m%d%H%M")
    body = (
        tpl.replace("{{details}}", details())
        .replace("{{shots}}", shots())
        .replace("{{chart}}", chart())
    )
    for lang, self_, other in (("fr", "", "en.html"), ("en", "en.html", "./")):
        html = body.replace("{{lang}}", lang).replace("{{self}}", self_)
        html = html.replace("{{other}}", other).replace("{{v}}", v)
        html = pick(html, lang)
        # The redesign lives in /nouveau/ (preview); shared files stay at the root.
        for d in ("assets/", "css/", "js/"):
            html = html.replace(f'"{d}', f'"../{d}')
        html = html.replace("hamzadenispro.github.io/", "hamzadenispro.github.io/nouveau/")
        html = html.replace("/nouveau/assets/img/og-image.jpg", "/assets/img/og-image-nouveau.jpg")
        html = html.replace('<meta name="theme-color"', '<meta name="robots" content="noindex" />\n  <meta name="theme-color"', 1)
        assert "⟪" not in html and "‖" not in html and "{{" not in html, f"unresolved marker in {lang}"
        out = ROOT / "nouveau" / ("index.html" if lang == "fr" else "en.html")
        out.parent.mkdir(exist_ok=True)
        out.write_text(html)
        print("wrote", out.name, len(html), "bytes")


if __name__ == "__main__":
    build()
