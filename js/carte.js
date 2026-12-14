/* carte.js — carte du portrait ([data-carte]) : elle se retourne toute seule, portrait puis faits clés.
 *
 * Tant qu'elle est à l'écran et que la souris n'est pas dessus, elle change de face toutes les PAUSE
 * millisecondes. Au survol, elle montre les faits clés (le temps de lire) et revient au portrait quand
 * la souris sort. Un clic, ou Entrée au clavier, la retourne et relance l'attente : le mouvement
 * automatique reprend ensuite, il ne s'arrête jamais pour de bon.
 * Mouvement réduit : pas de retournement automatique.
 */
document.querySelectorAll('[data-carte]').forEach((carte) => {
    const PAUSE = 6000;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, survol = false, minuteur = 0;

    const montrer = (dos) => carte.setAttribute('aria-pressed', String(carte.classList.toggle('est-retournee', dos)));
    // Chaque geste du visiteur repart d'une attente complète : pas de retournement juste après
    const relancer = () => {
        clearInterval(minuteur);
        if (!calme) minuteur = setInterval(() => {
            if (visible && !survol && !document.hidden) montrer(!carte.classList.contains('est-retournee'));
        }, PAUSE);
    };

    carte.addEventListener('click', () => { montrer(!carte.classList.contains('est-retournee')); relancer(); });
    // Souris : les faits clés à l'entrée, le portrait à la sortie
    carte.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { survol = true; montrer(true); } });
    carte.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { survol = false; montrer(false); relancer(); } });
    new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; }, { threshold: 0.6 }).observe(carte);
    relancer();
});
