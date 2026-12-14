/* retourne.js — cartes qui se retournent ([data-retourne]) : un clic, Entrée ou Espace montre l'autre face.
 * aria-pressed dit au lecteur d'écran quelle face est montrée. Le dessin est dans css/pages/accueil.css §5.
 */
document.querySelectorAll('[data-retourne]').forEach((carte) => {
    carte.addEventListener('click', () => {
        carte.setAttribute('aria-pressed', String(carte.classList.toggle('est-retournee')));
    });
});
