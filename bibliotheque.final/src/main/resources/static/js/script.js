// CONFIG
const API_URL = 'http://localhost:8080/api';
const contenu = document.getElementById('contenu');

let vueActive = null;
let livresCache = [];

// UTILITAIRES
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
        return false;
    }
    vueActive = nouvelleVue;
    viderVue();
    return true;
}

async function fetchJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Erreur serveur (${response.status})`);
    }
    return response.json();
}

function afficherErreur(message) {
    afficher(`<p style="color:red;">${message}</p>`);
}

// LIVRES
async function chargerLivres() {
    if (!toggleVue('livres')) return;

    try {
        const livres = await fetchJSON(`${API_URL}/livres`);
        livresCache = livres;
        afficherTableLivres(livres);
    } catch (e) {
        console.error(e);
        afficherErreur("Impossible de charger les livres.");
    }
}

function afficherTableLivres(livres) {

    // Catégories uniques
    let categories = [];
    for (let i = 0; i < livresCache.length; i++) {
        let cat = livresCache[i].categorie;
        if (!categories.includes(cat)) {
            categories.push(cat);
        }
    }

    let html = `
        <h2>Liste des livres</h2>

        <input
            type="text"
            id="rechercheTitre"
            placeholder="Rechercher par titre..."
        />

        <select id="filtreCategorie">
            <option value="">Toutes les catégories</option>
    `;

    for (let i = 0; i < categories.length; i++) {
        html += `<option value="${categories[i]}">${categories[i]}</option>`;
    }

    html += `
        </select>

        <br><br>

        <table border="1">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Auteur</th>
                    <th>Année</th>
                    <th>ISBN</th>
                    <th>Catégorie</th>
                    <th>Total</th>
                    <th>Disponibles</th>
                </tr>
            </thead>
            <tbody id="tableLivres"></tbody>
        </table>
    `;

    afficher(html);

    // Listeners
    document.getElementById('rechercheTitre')
        .addEventListener('input', filtrerLivres);

    document.getElementById('filtreCategorie')
        .addEventListener('change', filtrerLivres);

    afficherLignesLivres(livres);
}

function afficherLignesLivres(livres) {
    let html = '';

    for (let i = 0; i < livres.length; i++) {
        const livre = livres[i];
        html += `
            <tr>
                <td>${livre.id}</td>
                <td>${livre.titre}</td>
                <td>${livre.auteur}</td>
                <td>${livre.anneePublication}</td>
                <td>${livre.isbn}</td>
                <td>${livre.categorie}</td>
                <td>${livre.exemplairesTotal}</td>
                <td>${livre.exemplairesDisponibles}</td>
            </tr>
        `;
    }

    document.getElementById('tableLivres').innerHTML = html;
}

// MEMBRES
async function chargerMembres() {
    if (!toggleVue('membres')) return;

    try {
        const membres = await fetchJSON(`${API_URL}/membres`);

        if (membres.length === 0) {
            afficher('<p>Aucun membre trouvé.</p>');
            return;
        }

        let html = `
            <h2>Liste des membres</h2>
            <table border="1">
                <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>Prénom</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Date inscription</th>
                    <th>Actif</th>
                </tr>
        `;

        membres.forEach(m => {
            html += `
                <tr>
                    <td>${m.id}</td>
                    <td>${m.nom}</td>
                    <td>${m.prenom}</td>
                    <td>${m.email}</td>
                    <td>${m.telephone}</td>
                    <td>${m.dateInscription}</td>
                    <td>${m.actif ? 'Oui' : 'Non'}</td>
                </tr>
            `;
        });

        html += '</table>';
        afficher(html);

    } catch (e) {
        console.error(e);
        afficherErreur("Impossible de charger les membres.");
    }
}

// EMPRUNTS EN COURS
async function chargerEmprunts() {
    if (!toggleVue('emprunts')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/encours`);

        if (emprunts.length === 0) {
            afficher('<p>Aucun emprunt en cours.</p>');
            return;
        }

        let html = `
            <h2>Emprunts en cours</h2>
            <table border="1">
                <tr>
                    <th>ID</th>
                    <th>Livre</th>
                    <th>Membre</th>
                    <th>Date emprunt</th>
                    <th>Retour prévu</th>
                </tr>
        `;

        emprunts.forEach(e => {
            html += `
                <tr>
                    <td>${e.id}</td>
                    <td>${e.livre.titre}</td>
                    <td>${e.membre.nom}</td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                </tr>
            `;
        });

        html += '</table>';
        afficher(html);

    } catch (e) {
        console.error(e);
        afficherErreur("Impossible de charger les emprunts.");
    }
}

// EMPRUNTS EN RETARD
async function chargerEmpruntsEnRetard() {
    if (!toggleVue('retard')) return;

    try {
        const emprunts = await fetchJSON(`${API_URL}/emprunts/retard`);

        if (emprunts.length === 0) {
            afficher('<p>Aucun emprunt en retard.</p>');
            return;
        }

        let html = `
            <h2>Emprunts en retard</h2>
            <table border="1">
                <tr>
                    <th>ID</th>
                    <th>Livre</th>
                    <th>Membre</th>
                    <th>Date emprunt</th>
                    <th>Retour prévu</th>
                    <th>Jours de retard</th>
                </tr>
        `;

        emprunts.forEach(e => {
            const dateRetour = new Date(e.dateRetourPrevue);
            const aujourdHui = new Date();
            const diff = aujourdHui - dateRetour;
            const joursRetard = Math.max(
                0,
                Math.floor(diff / (1000 * 60 * 60 * 24))
            );

            html += `
                <tr>
                    <td>${e.id}</td>
                    <td>${e.livre.titre}</td>
                    <td>${e.membre.nom}</td>
                    <td>${e.dateEmprunt}</td>
                    <td>${e.dateRetourPrevue}</td>
                    <td>${joursRetard}</td>
                </tr>
            `;
        });

        html += '</table>';
        afficher(html);

    } catch (e) {
        console.error(e);
        afficherErreur("Impossible de charger les emprunts en retard.");
    }
}

// EMPRUNTS PAR MEMBRE
function chargerEmpruntsParMembre() {
    if (!toggleVue('empruntsMembre')) return;

    fetch(`${API_URL}/membres`)
        .then(r => r.json())
        .then(membres => {
            let html = `
                <h2>Emprunts par membre</h2>
                <select id="selectMembre" onchange="chargerEmpruntsMembreSelection()">
                    <option value="">-- Choisir un membre --</option>
            `;

            membres.forEach(m => {
                html += `<option value="${m.id}">${m.nom} ${m.prenom}</option>`;
            });

            html += `
                </select>
                <div id="empruntsMembre"></div>
            `;

            document.getElementById('contenu').innerHTML = html;
        })
        .catch(e => console.error(e));
}

function chargerEmpruntsMembreSelection() {
    const idMembre = document.getElementById('selectMembre').value;
    if (!idMembre) return;

    fetch(`${API_URL}/emprunts/membres/${idMembre}`)
        .then(r => r.json())
        .then(emprunts => {
            let html = `
                <table border="1">
                    <tr>
                        <th>Livre</th>
                        <th>Date emprunt</th>
                        <th>Retour prévu</th>
                    </tr>
            `;

            emprunts.forEach(e => {
                html += `
                    <tr>
                        <td>${e.livre.titre}</td>
                        <td>${e.dateEmprunt}</td>
                        <td>${e.dateRetourPrevue}</td>
                    </tr>
                `;
            });

            html += '</table>';
            document.getElementById('empruntsMembre').innerHTML = html;
        })
        .catch(e => console.error(e));
}

function filtrerLivres() {
    const titre = document.getElementById('rechercheTitre').value.toLowerCase();
    const categorie = document.getElementById('filtreCategorie').value;

    let resultat = [];

    for (let i = 0; i < livresCache.length; i++) {
        const livre = livresCache[i];
        const matchTitre = livre.titre.toLowerCase().includes(titre);
        const matchCategorie = categorie === '' || livre.categorie === categorie;

        if (matchTitre && matchCategorie) {
            resultat.push(livre);
        }
    }

    afficherLignesLivres(resultat);
}
