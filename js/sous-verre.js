/* sous-verre.js — attestations encadrées ([data-sous-verre]) : le cadre s'incline doucement vers le
 * pointeur et le reflet de la vitre le suit. On ne fait que poser des variables ; le dessin est dans
 * css/pages/accueil.css §5. Mouvement réduit ou écran tactile : rien ne bouge.
 */
document.querySelectorAll('[data-sous-verre]').forEach((cadre) => {
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return;
    const INCLINAISON = 6;                 // degrés au plus, vers le bord le plus proche du pointeur
    cadre.addEventListener('pointermove', (event) => {
        const b = cadre.getBoundingClientRect();
        const x = (event.clientX - b.left) / b.width, y = (event.clientY - b.top) / b.height;
        cadre.style.setProperty('--rx', `${((0.5 - y) * INCLINAISON).toFixed(2)}deg`);
        cadre.style.setProperty('--ry', `${((x - 0.5) * INCLINAISON).toFixed(2)}deg`);
        cadre.style.setProperty('--reflet', `${(x * 100).toFixed(1)}%`);
    });
    cadre.addEventListener('pointerleave', () => {
        for (const v of ['--rx', '--ry', '--reflet']) cadre.style.removeProperty(v);
    });
});
