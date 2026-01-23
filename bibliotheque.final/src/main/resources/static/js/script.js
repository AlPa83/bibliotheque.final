// CONFIG
const API_URL = 'http://localhost:8080/api';
const contenu = document.getElementById('contenu');

let vueActive = null;
let livresCache = [];

// NAV
/*  activates the button matching the current view */
function activerBouton(idVue) {
    const boutons = document.querySelectorAll('nav button');
    for (let i = 0; i < boutons.length; i++) {
        boutons[i].classList.remove('active');
        if (boutons[i].dataset.vue === idVue) {
            boutons[i].classList.add('active');
        }
    }
}

/* Welcome message */
function afficherBienvenue() {
    afficher(`
    <div class="welcome-container">
        <h2 class="welcome-text">Bienvenue dans la bibliothèque</h2>
    </div>
`);
}

// UTILITAIRES
// Injects HTML into the main container
function afficher(html) {
    contenu.innerHTML = html;
}

// Clears the current view content to prevent overlap or outdated data
function viderVue() {
    contenu.innerHTML = '';
}

// Handles view activation and toggling
function toggleVue(nouvelleVue) {
    if (vueActive === nouvelleVue) {
        vueActive = null;
        activerBouton(null);
        afficherBienvenue();
        return false;
    }

    vueActive = nouvelleVue;
    viderVue();
    activerBouton(nouvelleVue);
    return true;
}

// Fetches JSON data from an API endpoint
async function fetchJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Erreur serveur ${response.status}`);
    }
    return response.json();
}

// Displays an error message
function afficherErreur(msg) {
    afficher(`<p style="color:red;">${msg}</p>`);
}



// LIVRES
// Loads and displays the list of books
async function chargerLivres() {
    if (!toggleVue('livres')) return;

    try {
        livresCache = await fetchJSON(`${API_URL}/livres`);
        livresCache.sort((a, b) =>
            a.titre.localeCompare(b.titre, 'fr', { sensitivity: 'base' })
        );
        afficherTableLivres(livresCache);
    } catch {
        afficherErreur("Impossible de charger les livres.");
    }
}

// Displays the books table and filters by category
function afficherTableLivres(livres) {
    let categories = [];
    for (let i = 0; i < livres.length; i++) {
        if (!categories.includes(livres[i].categorie)) {
            categories.push(livres[i].categorie);
        }
    }

    let options = `<option value="">Toutes les catégories</option>`;
    for (let i = 0; i < categories.length; i++) {
        options += `<option value="${categories[i]}">${categories[i]}</option>`;
    }

    afficher(`
        <h2 data-count="${livres.length}">Liste des livres</h2>

        <input type="text" id="rechercheTitre" placeholder="Rechercher par titre...">
        <select id="filtreCategorie">${options}</select>

        <table>
            <thead>
                <tr>
                    <th>ID</th><th>Titre</th><th>Auteur</th>
                    <th>Année</th><th>ISBN</th>
                    <th>Catégorie</th><th>Total</th><th>Dispo</th>
                </tr>
            </thead>
            <tbody id="tableLivres"></tbody>
        </table>
    `);

    document.getElementById('rechercheTitre').addEventListener('input', filtrerLivres);
    document.getElementById('filtreCategorie').addEventListener('change', filtrerLivres);
    afficherLignesLivres(livres);
}

// Renders the rows of the books table
function afficherLignesLivres(livres) {
    let lignes = "";
    for (let i = 0; i < livres.length; i++) {
        const l = livres[i];
        lignes += `
            <tr>
                <td>${l.id}</td>
                <td>${l.titre}</td>
                <td>${l.auteur}</td>
                <td>${l.anneePublication}</td>
                <td>${l.isbn}</td>
                <td>${l.categorie}</td>
                <td>${l.exemplairesTotal}</td>
                <td>${l.exemplairesDisponibles}</td>
            </tr>
        `;
    }

    document.getElementById('tableLivres').innerHTML = lignes;

    // needed for the button
    const h2 = contenu.querySelector("h2[data-count]");
    if (h2) {
        h2.setAttribute("data-count", livres.length);
    }
}

// Filters books by title and category
function filtrerLivres() {
    const titre = document.getElementById('rechercheTitre').value.toLowerCase();
    const categorie = document.getElementById('filtreCategorie').value;

    let resultat = [];
    for (let i = 0; i < livresCache.length; i++) {
        const l = livresCache[i];
        if (
            l.titre.toLowerCase().includes(titre) &&
            (categorie === "" || l.categorie === categorie)
        ) {
            resultat.push(l);
        }
    }
    afficherLignesLivres(resultat);
}

// MEMBRES
// Loads and displays the list of members
async function chargerMembres() {
    if (!toggleVue('membres')) return;

    try {
        const membres = await fetchJSON(`${API_URL}/membres`);

        // Order by alphabet : last name → first name
       membres.sort((a, b) =>
    a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }) ||
    a.prenom.localeCompare(b.prenom, 'fr', { sensitivity: 'base' })
);

        let lignes = "";

        for (let i = 0; i < membres.length; i++) {
            const m = membres[i];
            lignes += `
                <tr>
                    <td>${m.id}</td>
                    <td>${m.nom}</td>
                    <td>${m.prenom}</td>
                    <td>${m.email}</td>
                    <td>${m.telephone}</td>
                    <td>${m.dateInscription}</td>
                    <td>${m.actif ? "Oui" : "Non"}</td>
                </tr>
            `;
        }

        afficher(`
            <h2>Liste des membres</h2>
            <table>
                <tr>
                    <th>ID</th><th>Nom</th><th>Prénom</th>
                    <th>Email</th><th>Téléphone</th>
                    <th>Date</th><th>Actif</th>
                </tr>
                ${lignes}
            </table>
        `);
    } catch {
        afficherErreur("Impossible de charger les membres.");
    }
}


// EMPRUNTS EN COURS
// Loads and displays active loans
async function chargerEmprunts() {
    if (!toggleVue('emprunts')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/encours`);

        // Orders by loan date : oldest → newest
        emprunts.sort((a, b) =>
            new Date(a.dateEmprunt) - new Date(b.dateEmprunt)
        );

        let lignes = "";

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            const enRetard = estEnRetard(e.dateRetourPrevue);

            lignes += `
                <tr>
                    <td>${e.id}</td>
                    <td>${e.livre.auteur}</td>
                    <td>${e.livre.titre}</td>
                    <td>${e.membre.nom} ${e.membre.prenom}</td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                </tr>
            `;
        }

        afficher(`
            <h2>Emprunts en cours</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Auteur</th>
                        <th>Livre</th>
                        <th>Membre</th>
                        <th>Date emprunt</th>
                        <th>Retour prévu</th>
                    </tr>
                </thead>
                <tbody>
                    ${lignes}
                </tbody>
            </table>
        `);

    } catch {
        afficherErreur("Impossible de charger les emprunts.");
    }
}

// Checks whether a due date has passed
function estEnRetard(dateRetourPrevue) {
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);

    const retour = new Date(dateRetourPrevue + "T23:59:59");
    return retour < aujourdHui;
}


// EMPRUNTS EN RETARD
// Loads and displays overdue loans
async function chargerEmpruntsEnRetard() {
    if (!toggleVue('retard')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/retard`);
        const now = new Date();

        // Order : from most to least overdue
        emprunts.sort((a, b) => {
            const retardA = now - new Date(a.dateRetourPrevue);
            const retardB = now - new Date(b.dateRetourPrevue);
            return retardB - retardA;
        });

        let lignes = "";

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            const MS_PER_DAY = 24 * 60 * 60 * 1000;
            const jours = Math.max(
                0,
                Math.floor((now - new Date(e.dateRetourPrevue)) / MS_PER_DAY)
            );

            lignes += `
                <tr>
                    <td>${e.id}</td>
                    <td>${e.livre.auteur}</td>
                    <td>${e.livre.titre}</td>
                    <td>${e.membre.nom}</td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                    <td>${jours}</td>
                </tr>
            `;
        }

        afficher(`
            <h2>Emprunts en retard</h2>
            <table>
                <tr>
                    <th>ID</th>
                    <th>Auteur</th>
                    <th>Livre</th>
                    <th>Membre</th>
                    <th>Date</th>
                    <th>Retour</th>
                    <th>Jours</th>
                </tr>
                ${lignes}
            </table>
        `);
    } catch {
        afficherErreur("Impossible de charger les retards.");
    }
}

// EMPRUNTS PAR MEMBRE
// Loads the loans by member interface
async function chargerEmpruntsParMembre() {
    if (!toggleVue('empruntsMembre')) return;

    try {
        const membres = await fetchJSON(`${API_URL}/membres`);
        let options = `<option value="">-- Choisir un membre --</option>`;

        for (let i = 0; i < membres.length; i++) {
            options += `<option value="${membres[i].id}">
                ${membres[i].nom} ${membres[i].prenom}
            </option>`;
        }

        afficher(`
            <h2>Emprunts par membre</h2>
            <select id="selectMembre">${options}</select>
            <div id="empruntsMembre"></div>
        `);

        document
            .getElementById('selectMembre')
            .addEventListener('change', chargerEmpruntsMembreSelection);

    } catch {
        afficherErreur("Impossible de charger les membres.");
    }
}

// Loads loans for the selected member
async function chargerEmpruntsMembreSelection() {
    const id = document.getElementById('selectMembre').value;
    if (!id) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/membres/${id}`);
        const now = new Date();

        // Orders by loan date : oldest → newest
        emprunts.sort((a, b) =>
            new Date(a.dateEmprunt) - new Date(b.dateEmprunt)
        );

        let lignes = "";

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            const enRetard = new Date(e.dateRetourPrevue) < now;

            lignes += `
                <tr class="${enRetard ? 'ligne-retard' : ''}">
                    <td>${e.livre.auteur}</td>    
                    <td>
                        ${e.livre.titre}
                        ${enRetard ? `<span class="badge-retard-inline">RETARD</span>` : ''}
                    </td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                </tr>
            `;
        }

        document.getElementById('empruntsMembre').innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Auteur</th>
                        <th>Livre</th>
                        <th>Date emprunt</th>
                        <th>Retour prévu</th>
                    </tr>
                </thead>
                <tbody>
                    ${lignes}
                </tbody>
            </table>
        `;

    } catch {
        document.getElementById('empruntsMembre').innerHTML =
            "<p style='color:red;'>Erreur chargement emprunts</p>";
    }
}

// initializes the app on page load
document.addEventListener("DOMContentLoaded", () => {
    afficherBienvenue();
});
