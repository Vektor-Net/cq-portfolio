/* v6.js — la mise en mouvement de la V6 (css/v6.css). Ne fait rien si le visiteur demande moins
 * d'animations (js/layout.js ne pose alors pas la classe v6-pret).
 *
 * Sommaire :
 *  1. Entrées en scène : un seul observateur pose .v6-vu (titres masqués, volets des images, cycle)
 *  2. Grands titres qui se décodent
 *  3. Lumière qui suit le pointeur sur le bord des surfaces de verre
 *  4. Passage carte → fiche (view-transition-name)
 *  5. Défilement : ligne de lecture (étapes, résultat) et profondeur du bandeau
 *
 * Les listes VOLETS et LECTURE ont leur double dans css/v6.css (états d'attente) : les changer ensemble.
 */
(() => {
    const racine = document.documentElement;
    if (racine.dataset.version !== '6' || !racine.classList.contains('v6-pret')) return;
    racine.dataset.v6 = 'actif';                // signale à js/layout.js que la V6 a démarré

    const VOLETS = 'main :is(.work-media, .shot > a, .figure, .world-map, .project-facts)';
    const LECTURE = '.rows .steps li, .rows > .row--key';
    const VERRES = '.faits, .table-scroll, .contact-form, .doc-repere, .rows > .row--key, .work-media, .shot > a';
    const SIGNES = '01<>/[]{}#$%&*+=';
    const LIGNE = 0.6;                          // ligne de lecture : 60 % de l'écran, comme le câble

    document.addEventListener('DOMContentLoaded', () => {
        const main = document.querySelector('main');
        if (!main) return;

        /* ---------- 1. Entrées en scène ---------- */
        const vue = new IntersectionObserver((entrees) => {
            for (const entree of entrees) {
                if (!entree.isIntersecting) continue;
                entree.target.classList.add('v6-vu');
                vue.unobserve(entree.target);
            }
        });     // ni seuil ni marge : un élément rogné par son volet a une surface nulle, et ce qui est
                // tout en bas de la page doit pouvoir entrer

        // Titres de partie : le texte monte dans sa ligne, derrière un masque
        for (const titre of main.querySelectorAll('h2')) {
            const masque = document.createElement('span');
            const ligne = document.createElement('span');
            masque.className = 'v6-masque';
            ligne.append(...titre.childNodes);
            masque.append(ligne);
            titre.append(masque);
            vue.observe(titre);
        }

        // Images et bandes : dévoilées par un volet, l'une après l'autre dans un même groupe
        for (const volet of main.querySelectorAll(VOLETS)) {
            const freres = [...volet.parentElement.parentElement.querySelectorAll(VOLETS)];
            volet.style.setProperty('--v6-rang', Math.min(freres.indexOf(volet), 4));
            vue.observe(volet);
        }
        // Le volet fini, on retire la découpe : elle rognerait le contour du focus
        main.addEventListener('transitionend', (event) => {
            if (event.propertyName === 'clip-path' && event.target.matches(VOLETS)) event.target.classList.add('v6-libre');
        });

        main.querySelectorAll('.cycle').forEach((cycle) => vue.observe(cycle));

        /* ---------- 2. Grands titres qui se décodent ---------- */
        // Chaque lettre garde sa largeur pendant l'effet : le titre ne bouge pas, ne se recoupe pas.
        const decoder = (titre) => {
            const origine = titre.innerHTML;
            titre.setAttribute('aria-label', titre.textContent.trim().replace(/\s+/g, ' '));
            const lettres = [];
            const marcheur = document.createTreeWalker(titre, NodeFilter.SHOW_TEXT);
            const textes = [];
            while (marcheur.nextNode()) textes.push(marcheur.currentNode);
            for (const texte of textes) {
                const morceaux = document.createDocumentFragment();
                for (const mot of texte.nodeValue.split(/(\s+)/)) {
                    if (!mot.trim()) { if (mot) morceaux.append(' '); continue; }
                    const bloc = document.createElement('span');
                    bloc.className = 'v6-mot';
                    for (const signe of mot) {
                        const lettre = document.createElement('span');
                        lettre.textContent = signe;
                        bloc.append(lettre);
                        lettres.push({ lettre, signe });
                    }
                    morceaux.append(bloc);
                }
                texte.replaceWith(morceaux);
            }
            for (const l of lettres) l.largeur = l.lettre.getBoundingClientRect().width;
            for (const l of lettres) l.lettre.style.width = `${l.largeur}px`;
            titre.classList.add('v6-decode');

            const DUREE = 850;
            const debut = performance.now();
            let dernier = 0;
            const pas = (t) => {
                const resolues = Math.floor(Math.min(1, (t - debut) / DUREE) * lettres.length);
                const brouiller = t - dernier > 45;         // les signes changent 20 fois par seconde, pas plus
                if (brouiller) dernier = t;
                lettres.forEach(({ lettre, signe }, i) => {
                    if (i < resolues) lettre.textContent = signe;
                    else if (brouiller) lettre.textContent = SIGNES[Math.floor(Math.random() * SIGNES.length)];
                });
                if (resolues < lettres.length) { requestAnimationFrame(pas); return; }
                titre.innerHTML = origine;                  // le vrai titre, avec son crénage
                titre.removeAttribute('aria-label');
            };
            requestAnimationFrame(pas);
        };
        // Sur l'accueil, première visite : le titre attend la levée de l'écran d'arrivée
        const arrivee = document.querySelector('.intro') && !racine.classList.contains('intro-vue');
        main.querySelectorAll('h1').forEach((titre) => setTimeout(() => decoder(titre), arrivee ? 1300 : 120));

        /* ---------- 3. Lumière qui suit le pointeur ---------- */
        // Le halo est limité au bord (css/v6.css) ; on ne pose le calque que là où ::after est libre.
        for (const verre of document.querySelectorAll(VERRES)) {
            if (getComputedStyle(verre, '::after').content !== 'none') continue;
            const style = getComputedStyle(verre);
            verre.classList.add('v6-verre');
            if (style.position === 'static') verre.classList.add('v6-verre--pose');
            if (style.overflow !== 'visible') verre.classList.add('v6-verre--dedans');
        }
        document.addEventListener('pointermove', (event) => {
            const verre = event.target.closest?.('.v6-verre');
            if (!verre) return;
            const boite = verre.getBoundingClientRect();
            verre.style.setProperty('--v6-x', `${event.clientX - boite.left}px`);
            verre.style.setProperty('--v6-y', `${event.clientY - boite.top}px`);
        }, { passive: true });

        /* ---------- 4. Passage carte → fiche ---------- */
        // L'aperçu de la carte cliquée devient la première capture de la fiche (nom posé côté fiche
        // dans css/v6.css). Un seul élément nommé par page, sinon le navigateur annule la transition.
        let nommee = null;
        document.addEventListener('click', (event) => {
            const image = event.target.closest('a.work')?.querySelector('.work-media img');
            if (!image) return;
            if (nommee) nommee.style.viewTransitionName = '';
            image.style.viewTransitionName = 'apercu';
            nommee = image;
        });

        /* ---------- 5. Défilement ---------- */
        const lecture = [...main.querySelectorAll(LECTURE)];
        const pluie = main.querySelector('.bandeau-pluie');
        let attente = 0;
        const suivre = () => {
            attente = 0;
            // Étapes et résultat : allumés quand la ligne de lecture les atteint, éteints si on remonte
            // En fin de page la ligne descend jusqu'au bas de l'écran : rien ne reste éteint
            const reste = racine.scrollHeight - scrollY - innerHeight;
            const seuil = innerHeight - Math.min(innerHeight * (1 - LIGNE), Math.max(0, reste));
            for (const element of lecture) element.classList.toggle('v6-lu', element.getBoundingClientRect().top <= seuil);
            // Bandeau : la pluie part plus vite que le texte (elle glisse sous la barre)
            if (pluie && scrollY < innerHeight) pluie.style.translate = `0 ${-scrollY * 0.22}px`;
        };
        addEventListener('scroll', () => { attente ||= requestAnimationFrame(suivre); }, { passive: true });
        addEventListener('resize', suivre);
        suivre();
    });
})();
