/* tri-tableau.js — rend triable un tableau marqué table[data-sortable].
 *
 * Chaque en-tête de colonne devient un bouton (souris et clavier) : un clic trie, un second
 * inverse l'ordre ; l'état est porté par aria-sort sur le <th>. Une cellule est comparée par
 * son attribut data-sort-value s'il existe (dates, cases cochées), sinon par son texte.
 * Le tri mélange les groupes (<tbody>) : les lignes passent dans un <tbody> unique et gardent
 * dans data-group le rang de leur groupe, pour que la page conserve leur couleur.
 * [data-sort-bar] (masquée sans JavaScript) contient [data-sort-status], qui annonce le tri,
 * et [data-sort-reset], qui rend l'ordre et les groupes d'origine.
 */
(() => {
    const table = document.querySelector('table[data-sortable]');
    if (!table) return;

    const headers = [...table.tHead.rows[0].cells];
    const groups = [...table.tBodies];
    // Lignes triables : une cellule par colonne (les titres de groupe n'en ont qu'une)
    const rows = [];
    groups.forEach((group, rank) => [...group.rows].forEach((row) => {
        if (row.cells.length !== headers.length) return;
        row.dataset.group = rank;
        rows.push(row);
    }));
    const sorted = document.createElement('tbody');

    const bar = document.querySelector('[data-sort-bar]');
    const status = bar.querySelector('[data-sort-status]');
    const reset = bar.querySelector('[data-sort-reset]');
    const hint = status.textContent;
    bar.hidden = false;

    const value = (row, column) => {
        const cell = row.cells[column];
        return cell.dataset.sortValue ?? cell.textContent.trim();
    };

    // Colonne de cases (0 / 1) : le premier clic montre d'abord les lignes cochées
    const isChecks = (column) => rows.every((row) => /^[01]$/.test(value(row, column)));

    function sortBy(column, descending) {
        const direction = descending ? -1 : 1;
        // « numeric » range A2 avant A10 ; à égalité, l'ordre du tableau officiel est gardé
        const ordered = [...rows].sort((a, b) =>
            direction * value(a, column).localeCompare(value(b, column), 'fr', { numeric: true }));

        sorted.append(...ordered);
        groups.at(-1).after(sorted);
        groups.forEach((group) => { group.hidden = true; });
        headers.forEach((header, i) => {
            if (i === column) header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
            else header.removeAttribute('aria-sort');
        });
        const order = isChecks(column)
            ? `lignes ${descending ? 'cochées' : 'non cochées'} d'abord`
            : `ordre ${descending ? 'décroissant' : 'croissant'}`;
        status.textContent = `Trié par « ${headers[column].dataset.label} », ${order}.`;
        reset.hidden = false;
    }

    reset.addEventListener('click', () => {
        rows.forEach((row) => groups[row.dataset.group].append(row));
        groups.forEach((group) => { group.hidden = false; });
        sorted.remove();
        headers.forEach((header) => header.removeAttribute('aria-sort'));
        status.textContent = hint;
        reset.hidden = true;
        headers[0].querySelector('button').focus(); // le bouton masqué perdrait le focus clavier
    });

    headers.forEach((header, column) => {
        // Nom lu dans l'annonce : l'intitulé complet (attribut title) s'il existe
        header.dataset.label = header.title || header.textContent.trim();
        const button = document.createElement('button');
        button.type = 'button';
        button.append(...header.childNodes);
        header.append(button);

        button.addEventListener('click', () => {
            const current = header.getAttribute('aria-sort');
            sortBy(column, current ? current === 'ascending' : isChecks(column));
        });
    });
})();
