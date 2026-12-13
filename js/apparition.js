/* apparition.js — les blocs arrivent en douceur quand ils entrent à l'écran.
 *
 * [data-reveal] : le bloc monte de quelques pixels et s'éclaircit. [data-reveal="cascade"] : ses
 * enfants arrivent l'un après l'autre. La classe .js-apparition, posée ici, masque les blocs avant leur
 * entrée : sans JavaScript, tout reste visible. Le style est dans css/composants.css.
 */
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-apparition');

    document.addEventListener('DOMContentLoaded', () => {
        const vue = new IntersectionObserver((entrees) => {
            for (const entree of entrees) {
                if (!entree.isIntersecting) continue;
                entree.target.classList.add('est-visible');
                vue.unobserve(entree.target);
            }
        }, { rootMargin: '0px 0px -8% 0px' });

        document.querySelectorAll('[data-reveal]').forEach((bloc) => {
            if (bloc.dataset.reveal === 'cascade') {
                [...bloc.children].forEach((enfant, rang) => enfant.style.setProperty('--rang', Math.min(rang, 8)));
            }
            vue.observe(bloc);
        });
    });
})();
