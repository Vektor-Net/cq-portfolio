/* compteur.js — les chiffres clés comptent jusqu'à leur valeur quand ils entrent à l'écran.
 *
 * [data-compte] sur un élément dont le texte contient un nombre (« 3 800 », « 42 sites », « 420 M€ ») :
 * seul le nombre défile, le reste du texte ne bouge pas. Sans animation demandée : valeur affichée telle quelle.
 */
document.addEventListener('DOMContentLoaded', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const DUREE = 1400;

    const compter = (element) => {
        const texte = element.textContent;
        const trouve = texte.match(/\d[\d\s ]*/);
        if (!trouve) return;
        const valeur = Number(trouve[0].replace(/\D/g, ''));
        const milliers = /\s| /.test(trouve[0].trim());      // « 3 800 » garde son espace, « 1989 » non
        const debut = performance.now();
        const pas = (t) => {
            const k = Math.min(1, (t - debut) / DUREE);
            const n = Math.round(valeur * (1 - Math.pow(1 - k, 5)));
            element.textContent = texte.replace(trouve[0].trim(), milliers ? n.toLocaleString('fr-FR').replace(/ /g, ' ') : String(n));
            if (k < 1) requestAnimationFrame(pas);
            else element.textContent = texte;
        };
        requestAnimationFrame(pas);
    };

    const vue = new IntersectionObserver((entrees) => {
        for (const entree of entrees) {
            if (!entree.isIntersecting) continue;
            compter(entree.target);
            vue.unobserve(entree.target);
        }
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-compte]').forEach((element) => vue.observe(element));
});
