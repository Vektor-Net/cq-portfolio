/* onglets.js — fiches de réalisation : le texte par onglets ([data-onglets]).
 *
 * Sans script, les parties (.onglet) se lisent l'une sous l'autre, chacune avec son titre. Ici : les
 * titres deviennent des onglets, une seule partie est affichée. Flèches du clavier pour passer de l'un
 * à l'autre. Chargé avant js/lignes.js : le câble se trace sur la page déjà repliée.
 */
document.querySelectorAll('[data-onglets]').forEach((bloc, n) => {
    const parties = [...bloc.querySelectorAll(':scope > .onglet')];
    if (parties.length < 2) return;
    const liste = Object.assign(document.createElement('div'), { className: 'onglets-liste', role: 'tablist' });
    const onglets = parties.map((partie, i) => {
        const titre = partie.querySelector('h2');
        const onglet = Object.assign(document.createElement('button'), { type: 'button', role: 'tab', id: `onglet-${n}-${i}`, textContent: titre.textContent });
        titre.classList.add('visually-hidden');
        partie.setAttribute('role', 'tabpanel');
        partie.setAttribute('aria-labelledby', onglet.id);
        liste.append(onglet);
        return onglet;
    });
    const ouvrir = (i, focus = false) => {
        parties.forEach((partie, k) => { partie.hidden = k !== i; });
        onglets.forEach((onglet, k) => { onglet.setAttribute('aria-selected', k === i); onglet.tabIndex = k === i ? 0 : -1; });
        if (focus) onglets[i].focus();
    };
    onglets.forEach((onglet, i) => {
        onglet.addEventListener('click', () => ouvrir(i));
        onglet.addEventListener('keydown', (event) => {
            const pas = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            if (pas) ouvrir((i + pas + onglets.length) % onglets.length, true);
        });
    });
    bloc.prepend(liste);
    bloc.classList.add('est-pret');
    ouvrir(0);
});
