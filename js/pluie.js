/* pluie.js — pluie de caractères du bandeau de l'accueil, dans <canvas data-pluie>.
 *
 * Chaque colonne est une goutte : une tête claire qui descend, suivie d'une traînée qui s'estompe.
 * À chaque image, la toile est effacée puis redessinée en entier à partir de l'état des gouttes :
 * aucun reste de caractère ne peut traîner à l'écran. Les caractères d'une case restent les mêmes
 * d'une image à l'autre (ils changent de temps en temps), pour une pluie lisible et non un scintillement.
 * Mouvement réduit : une image fixe. En pause quand le bandeau sort de l'écran.
 */
(() => {
    const toile = document.querySelector('canvas[data-pluie]');
    const dessin = toile?.getContext('2d');
    if (!dessin) return;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%*+=-/[]{}<>?';
    const CASE = 16;                  // largeur d'une colonne et hauteur d'une ligne, en pixels
    const style = getComputedStyle(document.documentElement);
    const bleu = style.getPropertyValue('--rgb-accent').trim();
    const blanc = style.getPropertyValue('--rgb-blanc').trim();
    const police = `14px ${style.getPropertyValue('--police-mono')}`;
    const signe = () => SIGNES[Math.floor(Math.random() * SIGNES.length)];

    let largeur = 0, hauteur = 0, lignes = 0;
    let gouttes = [];                 // une par colonne
    let image = null, avant = 0, taille = '';

    // Une goutte repart du haut, plus ou moins tôt, avec sa vitesse et sa longueur
    const relancer = (goutte, deSuite) => {
        goutte.longueur = 8 + Math.floor(Math.random() * 18);
        goutte.vitesse = 9 + Math.random() * 13;                      // lignes par seconde
        goutte.tete = deSuite ? Math.random() * lignes : -Math.random() * lignes * 0.8;
    };

    const mesurer = () => {
        const { clientWidth, clientHeight } = toile;
        if (taille === `${clientWidth}x${clientHeight}`) return;      // la pluie ne recommence pas pour rien
        taille = `${clientWidth}x${clientHeight}`;
        largeur = clientWidth; hauteur = clientHeight; lignes = Math.ceil(hauteur / CASE);
        const echelle = Math.min(devicePixelRatio || 1, 2);
        toile.width = largeur * echelle;
        toile.height = hauteur * echelle;
        dessin.setTransform(echelle, 0, 0, echelle, 0, 0);
        dessin.font = police;
        dessin.textBaseline = 'top';
        gouttes = Array.from({ length: Math.ceil(largeur / CASE) }, () => {
            const goutte = { signes: Array.from({ length: lignes + 1 }, signe) };
            relancer(goutte, true);
            return goutte;
        });
        dessiner();
    };

    const dessiner = () => {
        dessin.clearRect(0, 0, largeur, hauteur);
        gouttes.forEach((goutte, colonne) => {
            const tete = Math.floor(goutte.tete);
            for (let i = 0; i < goutte.longueur; i++) {
                const ligne = tete - i;
                if (ligne < 0 || ligne > lignes) continue;
                // La tête presque blanche, puis le bleu qui s'estompe vers le haut
                const force = 1 - i / goutte.longueur;
                dessin.fillStyle = i === 0 ? `rgba(${blanc}, 0.9)` : `rgba(${bleu}, ${(force * force * 0.85).toFixed(3)})`;
                dessin.fillText(goutte.signes[ligne], colonne * CASE, ligne * CASE);
            }
        });
    };

    const tomber = (t) => {
        image = requestAnimationFrame(tomber);
        const ecoule = Math.min(0.05, (t - avant) / 1000);            // au plus 50 ms : pas de saut au retour d'onglet
        avant = t;
        for (const goutte of gouttes) {
            goutte.tete += goutte.vitesse * ecoule;
            if (Math.random() < 0.04) goutte.signes[Math.floor(Math.random() * goutte.signes.length)] = signe();
            if (goutte.tete - goutte.longueur > lignes) relancer(goutte, false);
        }
        dessiner();
    };

    mesurer();
    new ResizeObserver(mesurer).observe(toile);
    if (calme) return;

    // N'anime que lorsque le bandeau est visible, pour économiser le processeur
    new IntersectionObserver(([entree]) => {
        if (entree.isIntersecting) {
            avant = performance.now();
            image ??= requestAnimationFrame(tomber);
        } else {
            cancelAnimationFrame(image);
            image = null;
        }
    }).observe(toile);
})();
