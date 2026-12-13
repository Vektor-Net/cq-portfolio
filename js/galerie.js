/* galerie.js — fiches de réalisation : la grande image et ses vignettes ([data-galerie]).
 *
 * Sans script, la page montre la première image et la liste des vignettes, qui sont des liens vers les
 * images. Ici : un clic sur une vignette, les flèches de la légende ou les touches ← → changent
 * l'image affichée et sa légende. Une seule image : ni flèches ni vignettes.
 */
document.querySelectorAll('[data-galerie]').forEach((galerie) => {
    const liens = [...galerie.querySelectorAll('.galerie-vignettes a')];
    if (liens.length < 2) return;
    const lien = galerie.querySelector('.galerie-image'), image = lien.querySelector('img');
    const legende = galerie.querySelector('.galerie-legende');
    galerie.querySelector('.galerie-verre').insertAdjacentHTML('beforeend', `
        <span class="nav-fleches">
            <button type="button" aria-label="Image précédente"><span class="fleche fleche--gauche" aria-hidden="true"></span></button>
            <output aria-live="polite"></output>
            <button type="button" aria-label="Image suivante"><span class="fleche" aria-hidden="true"></span></button>
        </span>`);
    const compteur = galerie.querySelector('output');
    const [avant, apres] = galerie.querySelectorAll('.nav-fleches button');
    let rang = 0;

    const montrer = (i) => {
        rang = (i + liens.length) % liens.length;
        const choisi = liens[rang];
        lien.href = image.src = choisi.href;
        image.width = choisi.dataset.largeur; image.height = choisi.dataset.hauteur;
        image.alt = legende.textContent = choisi.querySelector('img').alt;
        compteur.textContent = `${rang + 1} / ${liens.length}`;
        liens.forEach((l, k) => l.setAttribute('aria-current', k === rang));
        choisi.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    liens.forEach((l, i) => l.addEventListener('click', (event) => { event.preventDefault(); montrer(i); }));
    avant.addEventListener('click', () => montrer(rang - 1));
    apres.addEventListener('click', () => montrer(rang + 1));
    document.addEventListener('keydown', (event) => {
        if (event.target.closest('input, textarea, [role="tab"]')) return;
        if (event.key === 'ArrowLeft') montrer(rang - 1);
        if (event.key === 'ArrowRight') montrer(rang + 1);
    });
    compteur.textContent = `1 / ${liens.length}`;
    liens[0].setAttribute('aria-current', 'true');
});
