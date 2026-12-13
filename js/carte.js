/* carte.js — carte du portrait ([data-carte]) : elle se retourne toute seule, portrait puis faits clés.
 *
 * Tant qu'elle est à l'écran, elle change de face toutes les PAUSE millisecondes. Au survol de la souris,
 * elle se retourne aussitôt, reste ainsi (le temps de lire) et revient quand la souris sort. Un clic, ou
 * Entrée au clavier, la retourne et arrête le mouvement automatique : le visiteur a pris la main.
 * Mouvement réduit : pas de retournement automatique.
 */
document.querySelectorAll('[data-carte]').forEach((carte) => {
    const PAUSE = 6000;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, survol = false, manuel = false;

    const retourner = () => carte.setAttribute('aria-pressed', String(carte.classList.toggle('est-retournee')));

    carte.addEventListener('click', () => { manuel = true; retourner(); });
    // Souris : la carte se retourne à l'entrée et revient à la sortie
    carte.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { survol = true; retourner(); } });
    carte.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { survol = false; retourner(); } });
    new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; }, { threshold: 0.6 }).observe(carte);
    if (!calme) setInterval(() => { if (visible && !survol && !manuel && !document.hidden) retourner(); }, PAUSE);
});
