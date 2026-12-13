/* frappe.js — le rôle du bandeau s'écrit lettre par lettre, reste affiché, s'efface, puis recommence.
 *
 * S'applique à l'élément [data-frappe], qui contient le texte complet (affiché tel quel sans
 * JavaScript ou si le visiteur demande moins d'animations). Le texte complet reste lu par les
 * lecteurs d'écran ; les lettres pas encore écrites gardent leur place, invisibles : rien ne saute.
 */
(() => {
    const cible = document.querySelector('[data-frappe]');
    if (!cible || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Délais en millisecondes
    const ECRIRE = 85;          // entre deux lettres écrites
    const EFFACER = 40;         // entre deux lettres effacées
    const TENIR = 2600;         // texte complet affiché avant l'effacement
    const REPARTIR = 600;       // pause avant de réécrire

    const texte = cible.textContent.trim();
    cible.innerHTML = '<span class="visually-hidden"></span><span class="frappe-ecrit" aria-hidden="true"></span><span class="frappe-reste" aria-hidden="true"></span>';
    const [lu, ecrit, reste] = cible.children;
    lu.textContent = texte;
    cible.classList.add('est-frappe');

    let nombre = 0, efface = false;
    const montrer = (n) => { nombre = n; ecrit.textContent = texte.slice(0, n); reste.textContent = texte.slice(n); };
    const pas = () => {
        if (!efface && nombre < texte.length) { montrer(nombre + 1); setTimeout(pas, ECRIRE); }
        else if (!efface) { efface = true; setTimeout(pas, TENIR); }
        else if (nombre > 0) { montrer(nombre - 1); setTimeout(pas, EFFACER); }
        else { efface = false; setTimeout(pas, REPARTIR); }
    };

    // Première visite de la session : l'écriture attend la fin de l'écran d'arrivée
    const arrivee = !document.documentElement.classList.contains('intro-vue');
    montrer(0);
    setTimeout(pas, arrivee ? 1700 : 300);
})();
