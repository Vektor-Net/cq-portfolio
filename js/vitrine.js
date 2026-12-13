/* vitrine.js — page Réalisations : flèches et compteur de chaque vitrine (.vitrine-piste).
 *
 * La piste défile seule (molette, doigt, clavier). Les flèches avancent d'une carte, le compteur dit où
 * l'on est (« 1–3 / 15 »), le trait du bas montre la part visible. Tout tient à l'écran : rien n'est affiché.
 */
document.addEventListener('DOMContentLoaded', () => {
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.vitrine-piste').forEach((piste) => {
        const cartes = [...piste.children];
        const titre = piste.closest('.work-group').querySelector('.group-head');
        titre.insertAdjacentHTML('beforeend', `
            <div class="vitrine-nav">
                <output aria-live="polite"></output>
                <button class="rond" type="button" aria-label="Réalisations précédentes"><span class="fleche fleche--gauche" aria-hidden="true"></span></button>
                <button class="rond" type="button" aria-label="Réalisations suivantes"><span class="fleche" aria-hidden="true"></span></button>
            </div>`);
        const nav = titre.lastElementChild;
        const compteur = nav.querySelector('output');
        const [avant, apres] = nav.querySelectorAll('button');

        // Un pas : une carte et l'espace qui la suit
        const pas = () => cartes[1] ? cartes[1].offsetLeft - cartes[0].offsetLeft : piste.clientWidth;

        const afficher = () => {
            const reste = piste.scrollWidth - piste.clientWidth;
            nav.hidden = reste <= 1;
            avant.disabled = piste.scrollLeft <= 4;
            apres.disabled = piste.scrollLeft >= reste - 4;
            const espace = pas() - cartes[0].offsetWidth;
            const visibles = Math.max(1, Math.floor((piste.clientWidth + espace + 2) / pas()));
            const premiere = Math.round(piste.scrollLeft / pas());
            const derniere = Math.min(cartes.length, premiere + visibles);
            compteur.textContent = `${premiere + 1}${derniere > premiere + 1 ? `–${derniere}` : ''} / ${cartes.length}`;
        };

        const aller = (sens) => piste.scrollBy({ left: sens * pas(), behavior: calme ? 'auto' : 'smooth' });
        avant.addEventListener('click', () => aller(-1));
        apres.addEventListener('click', () => aller(1));
        piste.addEventListener('scroll', afficher, { passive: true });
        addEventListener('resize', afficher);
        afficher();
    });
});
