/* lignes.js — les lignes tech : un seul câble, de la barre de navigation jusqu'au bas de la page.
 *
 * Le câble de la marge gauche part du trait de la barre (jonction en T, sans pièce de raccord).
 * Le câble descend jusqu'au bas de la page ; chaque titre (h1, h2) y est un nœud, relié par un coude ;
 * chaque séparation entre deux parties en est une dérivation, qui file jusqu'au bord droit de la colonne ;
 * un cadre marqué data-cable (le portrait) y est branché : le courant descend sur lui et en fait le tour.
 * Le trait de la barre est toujours allumé. Le reste s'allume au même rythme : le câble jusqu'où l'on a
 * lu (60 % de la hauteur de l'écran), les nœuds et les dérivations au passage du câble, et les
 * filets gris de chaque bloc quand le câble arrive à sa hauteur. Des impulsions (.flux : fibre optique)
 * filent sur les parties allumées.
 * Tout est recalculé quand la page change de taille. Sans marge libre (petit écran) : pas de câble
 * de marge, les filets d'origine restent.
 */
document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main');
    const colonne = main?.querySelector('.container');
    const barre = document.querySelector('.barre');
    if (!main || !barre) return;

    const SVG = 'http://www.w3.org/2000/svg';
    const ECART = 44;                 // distance entre le câble et le bord de la colonne
    const RAYON = 10;                 // arrondi des coudes
    // Les filets de séparation entre parties (css/layout.css, groupes de réalisations, briques d'une
    // fiche) : ils deviennent des dérivations du câble
    const SEPARATIONS = 'main > section + section > .container, '
        + ':is(.company-block, .veille-block) + :is(.company-block, .veille-block), .e5-details, '
        + '.work-group, .briques';
    // Sous-barres : les filets à la couleur d'une catégorie (titre d'un groupe, catégorie du tableau).
    // Elles se remplissent comme les dérivations, dans leur couleur ; celles qui partent du bord de la
    // colonne sont branchées sur le câble
    const SOUS_BARRES = '.group-head, .e5-cat th';
    const PORTEE = 180;               // distance de lecture sur laquelle un filet se remplit
    // Zones de couleur : le câble, ses coudes et ses nœuds prennent la couleur de la catégorie qu'ils
    // longent (groupes de réalisations, catégories du tableau E5, années de la veille)
    const ZONES = '.work-group, .e5-group--a, .e5-group--b, .e5-group--c, .vuln-year-mark';
    const FONDU = 90;                 // longueur du dégradé entre deux couleurs du câble
    const TROU = 160;                 // à moins de ça de la zone suivante ou du bas de page, la couleur reste
    // Blocs dont les filets et liserés gris s'allument au passage du câble (css/layout.css, .cable-bloc) :
    // les deux premiers niveaux du contenu, les éléments d'une liste ou d'une grille, les lignes d'un tableau
    const BLOCS = 'main .container > *, main .container > * > *, main .container > * > * > :is(li, article, figure, div), '
        + 'main tbody tr, main details';
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Un bloc qui apparaît au défilement (js/apparition.js) glisse de 20 px vers sa place : on mesure
    // sa place d'arrivée, sinon un tracé calculé avant son arrivée resterait décalé d'autant
    const GLISSE = '[data-reveal]:not([data-reveal="cascade"]), [data-reveal="cascade"] > *';
    const place = (el) => {
        const b = el.getBoundingClientRect();
        let dy = 0;
        for (let a = el; a && a !== main; a = a.parentElement) {
            if (a.matches(GLISSE)) dy += parseFloat(getComputedStyle(a).translate.split(' ')[1]) || 0;
        }
        return dy ? { top: b.top - dy, bottom: b.bottom - dy, left: b.left, right: b.right, width: b.width, height: b.height } : b;
    };
    const creer = (nom, attributs) => {
        const element = document.createElementNS(SVG, nom);
        for (const [cle, valeur] of Object.entries(attributs)) element.setAttribute(cle, valeur);
        return element;
    };

    const rail = creer('svg', { class: 'rail', 'aria-hidden': 'true', focusable: 'false' });
    main.append(rail);
    // Partie allumée du câble : un trait fixe à l'écran, de la barre jusqu'où l'on a lu. Elle n'est pas
    // dans le rail : en remontant, Zen affichait en retard le haut d'un grand dessin qui défile, et le
    // câble se décrochait de la barre. Un trait fixe n'a rien à repeindre pendant le défilement.
    const allume = document.createElement('div');
    allume.className = 'cable-allume';
    allume.hidden = true;
    // Ses couleurs : un dégradé de la hauteur de la page, posé une fois (teinter), puis seulement glissé
    // pendant le défilement (peindre). Glisser ne coûte rien ; réécrire le dégradé à chaque image, si.
    const couleurs = document.createElement('span');
    allume.append(Object.assign(document.createElement('span'), { className: 'cable-teinte' }));
    allume.firstChild.append(couleurs);
    if (!calme) allume.append(Object.assign(document.createElement('span'), { className: 'cable-flux' }));
    document.body.append(allume);
    let reperes = [], filets = [], blocs = [], teintes = [];
    let cable = 0;                    // position du câble dans la fenêtre (0 : pas de câble)
    let haut = 0, bas = 0, lu = 0, cible = 0, image = 0;

    // Titres visibles de la page, hors rail de repères et blocs dépliables
    const titres = () => [...main.querySelectorAll('h1, h2')].filter((titre) =>
        !titre.closest('.visually-hidden, .doc-repere, details, dialog') && titre.getClientRects().length);

    // Changements de couleur le long du câble : [{ y, couleur }], du haut vers le bas. Une zone commence
    // au bord haut de son élément (au départ du coude de sa dérivation) ; après la dernière, le bleu revient.
    const teinter = (cadre) => {
        const bleu = `rgb(${getComputedStyle(main).getPropertyValue('--cat').trim()})`;
        const zones = [...main.querySelectorAll(ZONES)].filter((el) => el.getClientRects().length).map((el) => {
            const fin = el.matches('li') ? el.parentElement : el;     // une année court jusqu'à la suivante
            return {
                y: place(el).top - cadre.top - RAYON,
                fin: place(fin).bottom - cadre.top,
                couleur: `rgb(${getComputedStyle(el).getPropertyValue('--cat').trim()})`,
            };
        }).sort((a, b) => a.y - b.y);
        teintes = [{ y: -Infinity, couleur: bleu }];
        zones.forEach((zone, i) => {
            teintes.push({ y: zone.y, couleur: zone.couleur });
            const suivante = zones[i + 1];
            if ((suivante?.y ?? cadre.height) > zone.fin + TROU) teintes.push({ y: zone.fin, couleur: bleu });
        });
        teintes.sort((a, b) => a.y - b.y);
        // Chaque couleur se fond dans la suivante sur FONDU pixels ; le fondu se termine là où la zone commence
        couleurs.style.height = `${cadre.height}px`;
        couleurs.style.background = teintes.length > 1 ? `linear-gradient(${teintes.map(({ couleur }, i) =>
            `${couleur} ${Math.max(0, teintes[i].y)}px ${Math.max(0, (teintes[i + 1]?.y ?? cadre.height) - FONDU)}px`).join(', ')})` : '';
    };
    const teinte = (y) => teintes.findLast((point) => point.y <= y).couleur;

    const construire = () => {
        const cadre = main.getBoundingClientRect();
        rail.replaceChildren();
        reperes = []; filets = []; cable = 0;
        teinter(cadre);
        const separations = [...main.querySelectorAll(SEPARATIONS)].filter((el) => el.getClientRects().length);
        const sousBarres = [...main.querySelectorAll(SOUS_BARRES)].filter((el) =>
            el.getClientRects().length && parseFloat(getComputedStyle(el).borderTopWidth));
        [...separations, ...sousBarres].forEach((el) => { el.style.borderTopColor = ''; });
        // Un filet du rail : le tracé éteint, puis le même à la couleur de la catégorie de l'élément
        // (pathLength = 1), rempli selon l'avancée de la lecture (peindre)
        // seul : le tracé se fait d'un trait dès que la lecture atteint y, au lieu de suivre la lecture
        const filet = (el, y, d, remplaceFilet = true, seul = false) => {
            const trace = creer('path', { class: seul ? 'rail-branche trace-seul' : 'rail-branche', d, pathLength: 1 });
            trace.style.stroke = `rgb(${getComputedStyle(el).getPropertyValue('--cat')})`;
            rail.append(creer('path', { class: 'rail-branche-fond', d }), trace);
            if (remplaceFilet) el.style.borderTopColor = 'transparent';   // le tracé remplace le filet
            filets.push({ y, trace, seul });
        };
        blocs = [...main.querySelectorAll(BLOCS)].filter((el) => el !== rail && el.getClientRects().length).map((el) => {
            el.classList.add('cable-bloc');
            return { el, y: place(el).top - cadre.top };
        });

        const boite = colonne?.getBoundingClientRect();
        const x = boite
            ? Math.round(boite.left + parseFloat(getComputedStyle(colonne).paddingLeft) - ECART - cadre.left) + 0.5 : 0;
        if (x >= 16) {
            haut = parseFloat(getComputedStyle(main).paddingTop);
            const noeuds = titres().map((titre) => {
                const b = place(titre);
                const ligne = parseFloat(getComputedStyle(titre).lineHeight) || b.height;
                return Math.round(b.top - cadre.top + Math.min(b.height, ligne) / 2);
            }).filter((y) => y > haut + 20);
            const branches = separations.map((el) => {
                const b = place(el);
                // La dérivation s'arrête au bord du texte, pas à celui de la boîte
                const marge = parseFloat(getComputedStyle(el).paddingRight);
                return { el, y: Math.round(b.top - cadre.top) + 0.5, droite: Math.round(b.right - marge - cadre.left) };
            }).filter(({ y }) => y > haut + 20);
            bas = Math.max(...noeuds, ...branches.map(({ y }) => y), 0);
            if (bas) {
                // Le câble file jusqu'au bas de la page : il reste raccordé à la barre à tout moment
                bas = Math.round(cadre.height);
                cable = x + cadre.left;
                rail.append(creer('line', { class: 'rail-fond', x1: x, x2: x, y1: haut, y2: bas }));
                // Dérivations : elles partent du câble par un coude
                for (const { el, y, droite } of branches) filet(el, y - RAYON, `M${x} ${y - RAYON} q0 ${RAYON} ${RAYON} ${RAYON} H${droite}`);
                for (const el of sousBarres) {
                    const b = place(el);
                    const y = Math.round(b.top - cadre.top) + 0.75;
                    const gauche = Math.round(b.left - cadre.left), droite = Math.round(b.right - cadre.left);
                    // Une barre qui part du bord de la colonne est branchée sur le câble par un coude,
                    // comme une dérivation ; les autres restent à part
                    const branchee = Math.abs(gauche - (x + ECART)) <= 2;
                    filet(el, branchee ? y - RAYON : y, branchee
                        ? `M${x} ${y - RAYON} q0 ${RAYON} ${RAYON} ${RAYON} H${droite}` : `M${gauche} ${y} H${droite}`);
                }
                // Cadres reliés ([data-cable], le portrait de l'accueil) : une descente part de la dérivation
                // de leur partie, à l'aplomb du cadre ; arrivé en haut, le courant fait le tour du cadre par
                // les deux côtés et se rejoint en bas. Le cadre est donc tracé ici, pas par une bordure CSS.
                for (const el of main.querySelectorAll('[data-cable]')) {
                    const b = place(el);
                    const branche = branches.find((autre) => autre.el.contains(el) && autre.y < b.top - cadre.top);
                    el.classList.toggle('cable-cadre', Boolean(b.width && branche));
                    if (!b.width || !branche) continue;
                    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
                    const g = Math.round(b.left - cadre.left) + 0.5, d = Math.round(b.right - cadre.left) - 0.5;
                    const h = Math.round(b.top - cadre.top) + 0.5, bs = Math.round(b.bottom - cadre.top) - 0.5;
                    const cx = Math.round((g + d) / 2) + 0.5;
                    // La descente se trace quand la dérivation est arrivée à sa hauteur ; dès qu'elle touche
                    // le cadre, celui-ci se remplit d'un trait, tout seul (pas au rythme de la lecture)
                    const depart = branche.y - RAYON + PORTEE * (cx - x) / (branche.droite - x);
                    filet(el, depart, `M${cx} ${branche.y} V${h}`, false);
                    filet(el, depart + PORTEE, `M${cx} ${h} H${d - r} a${r} ${r} 0 0 1 ${r} ${r} V${bs - r} a${r} ${r} 0 0 1 ${-r} ${r} H${cx}`, false, true);
                    filet(el, depart + PORTEE, `M${cx} ${h} H${g + r} a${r} ${r} 0 0 0 ${-r} ${r} V${bs - r} a${r} ${r} 0 0 0 ${r} ${r} H${cx}`, false, true);
                    // Un nœud à la jonction, comme devant les titres
                    const noeud = creer('circle', { class: 'rail-noeud', cx, cy: h, r: 3.5 });
                    rail.append(noeud);
                    reperes.push({ y: depart + PORTEE + RAYON, elements: [noeud] });
                }
                // Titres : un coude en quart de cercle, puis un nœud
                for (const y of noeuds) {
                    const coude = creer('path', { class: 'rail-coude', d: `M${x} ${y - RAYON} q0 ${RAYON} ${RAYON} ${RAYON} H${x + 20}` });
                    const noeud = creer('circle', { class: 'rail-noeud', cx: x + 24, cy: y, r: 3.5 });
                    for (const element of [coude, noeud]) element.style.setProperty('--trait', teinte(y - RAYON));
                    rail.append(coude, noeud);
                    reperes.push({ y, elements: [coude, noeud] });
                }
                lu = Math.min(lu, bas);
            }
        }
        // Pas de pièce de raccord : le câble sort de sous la barre et bute sur son trait (jonction en T).
        // Rien ne doit déborder de la barre fixe : Zen repeint sinon un carré opaque dessous, qui masque
        // le haut du câble par moments.
        peindre();      // tout de suite : pas d'image où le câble retracé serait éteint
        viser();
    };

    const peindre = () => {
        // Blocs : allumés dès que la ligne de lecture (60 % de l'écran) atteint leur bord haut
        const lecture = scrollY - main.offsetTop + innerHeight * 0.6;
        for (const { el, y } of blocs) el.classList.toggle('est-allume', y <= lecture);
        allume.hidden = !cable;
        if (!cable) return;
        const y = Math.max(haut, Math.min(lu, bas));
        allume.style.left = `${cable}px`;
        // Le trait est fixe à l'écran : ses couleurs glissent dessous, calées sur la page
        const decalage = main.offsetTop - scrollY - barre.clientHeight;
        allume.style.height = `${Math.max(0, y + decalage)}px`;
        couleurs.style.translate = `0 ${decalage}px`;
        // Filets : remplis au rythme de la lecture, dans les deux sens (pas de durée propre)
        for (const { y: depart, trace, seul } of filets) {
            if (seul) trace.classList.toggle('est-trace', lu >= depart);
            else trace.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, (lu - depart) / PORTEE));
        }
        for (const { y: yRepere, elements } of reperes) {
            const atteint = yRepere - RAYON <= lu;
            elements.forEach((element) => element.classList.toggle('est-atteint', atteint));
        }
    };

    // Le câble rejoint sa cible en douceur, puis la boucle s'arrête
    const avancer = () => {
        lu += (cible - lu) * 0.16;
        if (Math.abs(cible - lu) < 0.5 || calme) lu = cible;
        peindre();
        image = lu === cible ? 0 : requestAnimationFrame(avancer);
    };

    const viser = () => {
        // En bas de page, le câble finit de s'allumer
        const fin = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        cible = fin ? bas : Math.max(haut, Math.min(bas, scrollY - main.offsetTop + innerHeight * 0.6));
        if (!image) image = requestAnimationFrame(avancer);
    };

    addEventListener('scroll', viser, { passive: true });
    // La page change de hauteur (images, blocs dépliés, police) : on retrace
    let attente = 0;
    new ResizeObserver(() => { cancelAnimationFrame(attente); attente = requestAnimationFrame(construire); }).observe(main);
    addEventListener('resize', construire);
    construire();
});
