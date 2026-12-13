/* visionneuse.js — les captures (.shot a) s'ouvrent en grand par-dessus la page, pas dans un nouvel onglet.
 *
 * On ferme avec ✕, Échap ou un clic à côté de l'image ; ← → (clavier ou boutons) passent d'une capture à
 * l'autre. <dialog> natif : le focus revient tout seul à la vignette. Le style est dans css/visionneuse.css.
 */
document.addEventListener('DOMContentLoaded', () => {
    const liens = [...document.querySelectorAll('.shot a')];
    if (!liens.length) return;

    document.body.insertAdjacentHTML('beforeend', `
        <dialog class="visionneuse" aria-label="Capture en grand">
            <figure><img alt=""><figcaption></figcaption></figure>
            <button type="button" class="rond visionneuse-fermer" aria-label="Fermer">✕</button>
            <button type="button" class="rond visionneuse-avant" aria-label="Capture précédente"><span class="fleche fleche--gauche" aria-hidden="true"></span></button>
            <button type="button" class="rond visionneuse-apres" aria-label="Capture suivante"><span class="fleche" aria-hidden="true"></span></button>
        </dialog>`);
    const boite = document.body.lastElementChild;
    const image = boite.querySelector('img');
    const legende = boite.querySelector('figcaption');
    let rang = 0;

    const montrer = (i) => {
        rang = (i + liens.length) % liens.length;
        const lien = liens[rang];
        image.src = lien.href;
        image.alt = lien.querySelector('img')?.alt ?? '';
        legende.textContent = lien.closest('.shot').querySelector('figcaption')?.textContent ?? '';
        legende.insertAdjacentHTML('beforeend', `<span>${rang + 1} / ${liens.length}</span>`);
    };

    liens.forEach((lien, i) => lien.addEventListener('click', (event) => {
        event.preventDefault();
        montrer(i);
        boite.showModal();
    }));
    boite.querySelector('.visionneuse-fermer').addEventListener('click', () => boite.close());
    boite.querySelector('.visionneuse-avant').addEventListener('click', () => montrer(rang - 1));
    boite.querySelector('.visionneuse-apres').addEventListener('click', () => montrer(rang + 1));
    // Clic sur le fond (hors image et boutons) : on ferme
    boite.addEventListener('click', (event) => { if (event.target === boite || event.target.tagName === 'FIGURE') boite.close(); });
    boite.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') montrer(rang - 1);
        if (event.key === 'ArrowRight') montrer(rang + 1);
    });
    boite.addEventListener('close', () => image.removeAttribute('src'));
});
