/* layout.js — barre de navigation et pied de page, écrits une seule fois (<site-header>, <site-footer>).
 *
 * Chargé dans le <head>, sans defer : les balises sont remplies dès que le navigateur les lit,
 * la page s'affiche complète, sans clignotement.
 *
 * Sommaire :
 *  1. Chemins et liens du menu (LIENS)
 *  2. <site-header> : lien d'évitement, menu, menu replié du téléphone
 *  3. Trait de la barre : il se soulève en triangle sous le lien actif et suit le survol
 *  4. <site-footer>
 *  5. Écran d'arrivée : vu une fois par session
 *  6. Mouvement : état d'attente des entrées en scène (css/v6.css, js/v6.js)
 */

/* ---------- 1. Chemins et liens ----------
 * Ce fichier est toujours dans js/ : la racine du site est le dossier parent de son adresse.
 * Les liens en partent, sans ../ à adapter selon la page (marche aussi en file://). */
const RACINE = new URL('../', document.currentScript.src);
const adresse = (chemin) => new URL(chemin, RACINE).href;
const PAGE = decodeURI(location.pathname).slice(decodeURI(RACINE.pathname).length) || 'index.html';

// Ajouter une page au menu = une ligne ici. rubrique : les pages de ce dossier allument aussi le lien.
const LIENS = [
    { page: 'index.html', nom: 'Accueil' },
    { page: 'pages/briefcase.html', nom: 'Entreprise' },
    { page: 'pages/projects.html', nom: 'Réalisations', rubrique: 'pages/projets/' },
    { page: 'pages/tableau-e5.html', nom: 'Tableau E5' },
    { page: 'pages/veille.html', nom: 'Veille' },
    { page: 'pages/contact.html', nom: 'Contact' },
];

/* ---------- 2. <site-header> ---------- */
class SiteHeader extends HTMLElement {
    connectedCallback() {
        const liens = LIENS.map(({ page, nom, rubrique }) => {
            const actif = PAGE === page ? ' aria-current="page"'
                : rubrique && PAGE.startsWith(rubrique) ? ' aria-current="true"' : '';
            return `<li><a href="${adresse(page)}"${actif}>${nom}</a></li>`;
        }).join('');

        this.innerHTML = `
            <a class="evitement" href="#contenu">Aller au contenu</a>
            <header class="barre">
                <span class="barre-fond"></span>
                <nav class="barre-nav container" aria-label="Navigation principale">
                    <a class="barre-nom" href="${adresse('index.html')}" aria-label="Corentin QUINIO, accueil">Corentin QUINIO</a>
                    <button class="barre-menu" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="barre-liens">
                        <span></span><span></span>
                    </button>
                    <ul class="barre-liens" id="barre-liens">${liens}</ul>
                </nav>
                <svg class="barre-trait" aria-hidden="true" focusable="false">
                    <path class="allume"/>
                    <path class="flux flux-traine"/>
                    <path class="flux flux-tete"/>
                </svg>
            </header>`;

        this.menu = this.querySelector('.barre-liens');
        this.bouton = this.querySelector('.barre-menu');
        this.bouton.addEventListener('click', () => this.ouvrir(this.bouton.getAttribute('aria-expanded') !== 'true'));
        this.menu.addEventListener('click', (event) => { if (event.target.closest('a')) this.ouvrir(false); });
        addEventListener('keydown', (event) => { if (event.key === 'Escape') this.ouvrir(false); });
        this.tracer();
    }

    ouvrir(oui) {
        this.bouton.setAttribute('aria-expanded', String(oui));
        this.bouton.setAttribute('aria-label', oui ? 'Fermer le menu' : 'Ouvrir le menu');
        this.menu.classList.toggle('est-ouvert', oui);
    }

    /* ---------- 3. Trait de la barre ----------
     * Comme la barre du bureau : le filet du bas se soulève en un petit triangle creux sous le lien
     * actif. Ligne et triangle sont un seul tracé ; le fond de verre est découpé le long du trait
     * (on voit la page dans le triangle). Le triangle glisse sous le lien survolé (300 ms,
     * easeOutQuint) puis revient. Menu replié (téléphone) : trait droit.
     * Le trait est le même câble que celui de la marge : toujours allumé sur toute la largeur, parcouru
     * d'impulsions ; le câble de la marge (js/lignes.js) en part. */
    tracer() {
        const barre = this.querySelector('.barre');
        const fond = this.querySelector('.barre-fond');
        const traits = this.querySelectorAll('.barre-trait path');
        const actif = this.menu.querySelector('[aria-current]');
        const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const BASE = 16, HAUT = 8;      // base et hauteur du triangle
        let centre = null, image = 0;

        const dessiner = () => {
            const l = barre.clientWidth, y = barre.clientHeight - 1;
            const pointe = centre !== null && this.bouton.offsetParent === null;   // menu déplié seulement
            const triangle = pointe ? ` H${centre - BASE / 2} L${centre} ${y - HAUT} L${centre + BASE / 2} ${y}` : '';
            traits.forEach((trait) => trait.setAttribute('d', `M0 ${y}${triangle} H${l}`));
            fond.style.clipPath = pointe
                ? `path('M0 0 H${l} V${y} H${centre + BASE / 2} L${centre} ${y - HAUT} L${centre - BASE / 2} ${y} H0 Z')` : '';
        };
        const milieu = (lien) => { const b = lien.getBoundingClientRect(); return b.left + b.width / 2; };
        const aller = (lien) => {
            cancelAnimationFrame(image);
            if (!lien) { centre = null; dessiner(); return; }
            const cible = milieu(lien);
            if (centre === null || calme) { centre = cible; dessiner(); return; }
            const depart = centre, debut = performance.now();
            const pas = (t) => {
                const k = Math.min(1, (t - debut) / 300);
                centre = depart + (cible - depart) * (1 - Math.pow(1 - k, 5));   // easeOutQuint
                dessiner();
                if (k < 1) image = requestAnimationFrame(pas);
            };
            image = requestAnimationFrame(pas);
        };

        const suivre = (event) => { const lien = event.target.closest('a'); if (lien) aller(lien); };
        this.menu.addEventListener('pointerover', suivre);
        this.menu.addEventListener('focusin', suivre);
        this.menu.addEventListener('pointerleave', () => aller(actif));
        this.menu.addEventListener('focusout', () => aller(actif));

        // La position dépend de la largeur de la fenêtre et de l'arrivée de la police
        const replacer = () => { cancelAnimationFrame(image); centre = actif ? milieu(actif) : null; dessiner(); };
        replacer();
        addEventListener('resize', replacer);
        document.fonts?.ready.then(replacer);
    }
}

/* ---------- 4. <site-footer> ---------- */
class SiteFooter extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <footer class="pied">
                <div class="container">
                    <p>© ${new Date().getFullYear()} Corentin QUINIO · Portfolio BTS SIO SISR</p>
                    <p><a href="${adresse('pages/mentions-legales.html')}">Mentions légales</a></p>
                </div>
            </footer>`;
    }
}

customElements.define('site-header', SiteHeader);
customElements.define('site-footer', SiteFooter);

/* ---------- 5. Écran d'arrivée ----------
 * Joué une fois par session sur l'accueil (css/pages/accueil.css). La classe est posée avant
 * l'affichage : pas de clignotement aux visites suivantes. */
try {
    if (sessionStorage.getItem('intro-vue')) document.documentElement.classList.add('intro-vue');
    sessionStorage.setItem('intro-vue', '1');
} catch { document.documentElement.classList.add('intro-vue'); }

/* ---------- 6. Mouvement ----------
 * Les éléments attendent leur entrée en scène, masqués (classe v6-pret), seulement si le mouvement
 * est permis. Posée ici, avant le premier affichage. Si js/v6.js ne démarre pas, tout redevient
 * visible au bout de 3 s. */
{
    const racine = document.documentElement;
    racine.dataset.version = '6';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        racine.classList.add('v6-pret');
        setTimeout(() => { if (racine.dataset.v6 !== 'actif') racine.classList.remove('v6-pret'); }, 3000);
    }
}
