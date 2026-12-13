/* frise.js — frise de la Veille : un clic sur une ligne (.timeline-node) déplie son détail.
 *
 * Le bouton .timeline-dot couvre toute la ligne ; son aria-expanded dit l'état, la classe .est-ouvert
 * déplie le détail (css/pages/veille.css). Une seule ligne ouverte à la fois ; Échap referme.
 */
document.addEventListener('DOMContentLoaded', () => {
    const lignes = [...document.querySelectorAll('.timeline-node')];

    const ouvrir = (ligne, oui) => {
        ligne.classList.toggle('est-ouvert', oui);
        ligne.querySelector('.timeline-dot').setAttribute('aria-expanded', String(oui));
    };

    lignes.forEach((ligne) => {
        ligne.querySelector('.timeline-dot').addEventListener('click', () => {
            const dejaOuvert = ligne.classList.contains('est-ouvert');
            lignes.forEach((autre) => ouvrir(autre, false));
            ouvrir(ligne, !dejaOuvert);
        });
    });
    addEventListener('keydown', (event) => { if (event.key === 'Escape') lignes.forEach((ligne) => ouvrir(ligne, false)); });
});
