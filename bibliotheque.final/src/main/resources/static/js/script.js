// ================= CONFIG =================
const API_URL = 'http://localhost:8080/api';
const contenu = document.getElementById('contenu');

let vueActive = null;
let livresCache = [];

// ================= NAV =================
function activerBouton(idVue) {
    const boutons = document.querySelectorAll('nav button');
    for (let i = 0; i < boutons.length; i++) {
        boutons[i].classList.remove('active');
        if (boutons[i].dataset.vue === idVue) {
            boutons[i].classList.add('active');
        }
    }
}

// ================= UTILITAIRES =================
function afficher(html) {
    contenu.innerHTML = html;
}

function viderVue() {
    contenu.innerHTML = '';
}

function toggleVue(nouvelleVue) {
    if (vueActive === nouvelleVue) {
        viderVue();
        vueActive = null;
        activerBouton(null);
        return false;
    }
    vueActive = nouvelleVue;
    viderVue();
    activerBouton(nouvelleVue);
    return true;
}

async function fetchJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Erreur serveur ${response.status}`);
    }
    return response.json();
}

function afficherErreur(msg) {
    afficher(`<p style="color:red;">${msg}</p>`);
}

// ================= LIVRES =================
async function chargerLivres() {
    if (!toggleVue('livres')) return;

    try {
        livresCache = await fetchJSON(`${API_URL}/livres`);
        afficherTableLivres(livresCache);
    } catch {
        afficherErreur("Impossible de charger les livres.");
    }
}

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

    const h2 = contenu.querySelector("h2[data-count]");
    if (h2) {
        h2.setAttribute("data-count", livres.length);
    }
}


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

// ================= MEMBRES =================
async function chargerMembres() {
    if (!toggleVue('membres')) return;

    try {
        const membres = await fetchJSON(`${API_URL}/membres`);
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

// ================= EMPRUNTS EN COURS =================
async function chargerEmprunts() {
    if (!toggleVue('emprunts')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/encours`);
        let lignes = "";

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            lignes += `
                <tr>
                    <td>${e.id}</td>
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
                <tr>
                    <th>ID</th><th>Livre</th><th>Membre</th>
                    <th>Date emprunt</th><th>Retour prévu</th>
                </tr>
                ${lignes}
            </table>
        `);
    } catch {
        afficherErreur("Impossible de charger les emprunts.");
    }
}

// ================= EMPRUNTS EN RETARD =================
async function chargerEmpruntsEnRetard() {
    if (!toggleVue('retard')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/retard`);
        let lignes = "";
        const now = new Date();

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            const jours = Math.max(
                0,
                Math.floor((now - new Date(e.dateRetourPrevue)) / 86400000)
            );

            lignes += `
                <tr>
                    <td>${e.id}</td>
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
                    <th>ID</th><th>Livre</th><th>Membre</th>
                    <th>Date</th><th>Retour</th><th>Jours</th>
                </tr>
                ${lignes}
            </table>
        `);
    } catch {
        afficherErreur("Impossible de charger les retards.");
    }
}

// ================= EMPRUNTS PAR MEMBRE =================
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

async function chargerEmpruntsMembreSelection() {
    const id = document.getElementById('selectMembre').value;
    if (!id) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/membres/${id}`);
        let lignes = "";

        for (let i = 0; i < emprunts.length; i++) {
            const e = emprunts[i];
            lignes += `
                <tr>
                    <td>${e.livre.titre}</td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                </tr>
            `;
        }

        document.getElementById('empruntsMembre').innerHTML = `
            <table>
                <tr>
                    <th>Livre</th><th>Date emprunt</th><th>Retour prévu</th>
                </tr>
                ${lignes}
            </table>
        `;
    } catch {
        document.getElementById('empruntsMembre').innerHTML =
            "<p style='color:red;'>Erreur chargement emprunts</p>";
    }
}
