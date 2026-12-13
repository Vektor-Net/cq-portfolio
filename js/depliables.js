/* depliables.js — ouvre le <details> visé par une ancre (#A1, #B3…).
 *
 * Un lien vers l'ancre d'un <details> fait défiler jusqu'à lui sans l'ouvrir : on l'ouvre
 * ici, à l'arrivée sur la page et à chaque clic sur un lien interne (tableau E5 → preuves),
 * même si l'adresse porte déjà cette ancre.
 */
(() => {
    if (!document.querySelector('details[id]')) return;

    function openTarget(hash) {
        const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target instanceof HTMLDetailsElement) target.open = true;
    }

    openTarget(location.hash);
    addEventListener('hashchange', () => openTarget(location.hash));
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href*="#"]');
        if (link?.pathname === location.pathname) openTarget(link.hash);
    });
})();
