/* contact.js — formulaire de contact (form[data-contact-form]), envoyé au service Web3Forms.
 *
 * Aucune adresse n'est écrite dans le site : Web3Forms transfère le message par e-mail.
 * Ici : contrôle des champs avec des messages en français, envoi sans recharger la page,
 * compte rendu dans .form-status (lu par les lecteurs d'écran), et pré-remplissage
 * « Demande de CV » (lien [data-request-cv] ou adresse ?objet=cv).
 * Chaque champ est dans un .field, avec son message d'erreur dans #<id du champ>-error.
 */
(() => {
    const form = document.querySelector('form[data-contact-form]');
    if (!form) return;

    const MESSAGES = {
        valueMissing: 'Ce champ est obligatoire.',
        typeMismatch: 'Adresse e-mail invalide (exemple : nom@domaine.fr).',
        tooShort: 'Message trop court.',
    };

    const button = form.querySelector('button[type="submit"]');
    const buttonLabel = button.querySelector('span');
    const status = form.querySelector('.form-status');
    const fields = [...form.querySelectorAll('.field :is(input, textarea)')];

    function setStatus(text, kind = '') {
        status.textContent = text;
        status.className = `form-status${kind && ` is-${kind}`}`;
    }

    // Affiche (ou efface) l'erreur d'un champ ; renvoie vrai s'il est valide
    function checkField(field) {
        const error = document.getElementById(`${field.id}-error`);
        const problem = Object.keys(MESSAGES).find((key) => field.validity[key])
            || (field.value.trim() === '' && 'valueMissing');

        // Le lecteur d'écran annonce l'erreur quand le champ reçoit le focus
        field.setAttribute('aria-invalid', String(Boolean(problem)));
        if (problem) field.setAttribute('aria-describedby', error.id);
        else field.removeAttribute('aria-describedby');
        error.textContent = problem ? MESSAGES[problem] : '';
        return !problem;
    }

    function prefillCvRequest() {
        const { name, subject, message } = form.elements;
        subject.value = 'Demande de CV';
        message.value = "Bonjour Corentin,\n\nPourriez-vous m'envoyer votre CV ?\n\n";
        (name.value ? message : name).focus({ preventScroll: true });
        form.scrollIntoView({ block: 'start' }); // doux ou non : réglé par scroll-behavior (base.css)
    }

    if (new URLSearchParams(location.search).get('objet') === 'cv') prefillCvRequest();

    document.querySelector('[data-request-cv]')?.addEventListener('click', (event) => {
        event.preventDefault();
        prefillCvRequest();
    });

    // Après une première erreur, le champ se revérifie pendant la saisie
    fields.forEach((field) => field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') checkField(field);
    }));

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const invalid = fields.filter((field) => !checkField(field));
        if (invalid.length) {
            invalid[0].focus();
            setStatus('Vérifiez les champs signalés.', 'error');
            return;
        }

        const data = new FormData(form);
        data.set('subject', `[Portfolio] ${data.get('subject')}`);

        button.disabled = true;
        buttonLabel.textContent = 'Envoi…';
        setStatus('');

        try {
            const response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message);

            form.reset();
            setStatus('Merci, votre message est bien parti. Je vous réponds dès que possible.', 'success');
        } catch {
            setStatus("L'envoi a échoué. Vérifiez votre connexion et réessayez dans un instant.", 'error');
        } finally {
            button.disabled = false;
            buttonLabel.textContent = 'Envoyer le message';
        }
    });
})();
