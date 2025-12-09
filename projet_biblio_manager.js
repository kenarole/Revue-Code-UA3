// CONSTANTES ET ÉTAT DE L’APPLICATION

// Clé utilisée dans localStorage pour stocker les livres
const STORAGE_KEY = "biblio_db_final";

// Tableau contenant tous les livres (état en mémoire)
let database = [];

// Dernier identifiant utilisé (uid)
let lastUid = 0;



// RÉFÉRENCES AUX ÉLÉMENTS DU DOM
// On récupère tous les éléments HTML dont on a besoin
// pour éviter de refaire des "document.getElementById" partout.

const bookForm = document.getElementById("bookForm");
const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const typeSelect = document.getElementById("typeSelect");
const isbnInput = document.getElementById("isbnInput");
const searchInput = document.getElementById("searchInput");

const messageZone = document.getElementById("messageZone");
const counterSpan = document.getElementById("counter");
const tableBody = document.getElementById("tableBody");
const resetButton = document.getElementById("resetButton");


// INITIALISATION DE L’APPLICATION
// Quand la page est chargée, on recharge les livres
// depuis localStorage et on affiche le tableau.
document.addEventListener("DOMContentLoaded", () => {
    loadFromStorage();
    renderTable();
});

// Envoi du formulaire "ENREGISTRER"
bookForm.addEventListener("submit", (event) => {
    // Empêche le rechargement de la page
    event.preventDefault();
    handleAddBook();
});

// Champ de recherche : on filtre à chaque frappe
searchInput.addEventListener("input", () => {
    filterTable(searchInput.value);
});

// Bouton RAZ : supprime tout l’inventaire
resetButton.addEventListener("click", () => {
    if (confirm("Supprimer tous les livres ?")) {
        localStorage.removeItem(STORAGE_KEY);
        database = [];
        lastUid = 0;
        renderTable();
        showMessage("Inventaire réinitialisé.");
    }
});

// 4. FONCTIONS DE PERSISTANCE (localStorage)

// Charge les données depuis localStorage (format JSON)
function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        // Première utilisation : rien à charger
        return;
    }

    try {
        // On remplace l’ancien eval() dangereux par JSON.parse
        const parsed = JSON.parse(raw);

        // On vérifie que c’est bien un tableau
        if (Array.isArray(parsed)) {
            database = parsed;

            // On retrouve le plus grand uid pour continuer la numérotation
            if (database.length > 0) {
                lastUid = Math.max(...database.map((item) => item.uid || 0));
            }
        }
    } catch (error) {
        // En cas de données corrompues, on log l’erreur
        console.log("Erreur de lecture des données.");
    }
}

// Sauvegarde l’état actuel dans localStorage
function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}


// GESTION DU FORMULAIRE D’AJOUT DE LIVRE

// Ajoute un livre dans la base (database) à partir du formulaire
function handleAddBook() {
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const typeValue = typeSelect.value;
    const isbn = isbnInput.value.trim();

    // Validation très simple, équivalente à ton ancien code
    if (!title) {
        alert("Erreur Titre");
        return;
    }
    if (!author) {
        alert("Erreur Auteur");
        return;
    }
    if (isbn.length <= 3) {
        alert("Erreur ISBN");
        return;
    }

    // On crée un nouvel identifiant unique
    lastUid += 1;

    // On génère une date « du jour » au même format que l’ancien code
    const today = new Date();
    const dateString = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;

    // On traduit la valeur du <select> en étiquette lisible
    const typeLabel = getTypeLabel(typeValue);

    // Objet représentant un livre dans notre modèle
    const book = {
        uid: lastUid,           
        name: title,            
        authorName: author,         
        type: typeLabel,         
        details: `${isbn} | ${dateString}`, 
        isDeleted: false
    };

    // On ajoute dans le tableau en mémoire
    database.push(book);

    // On sauvegarde sur disque (localStorage)
    saveToStorage();

    // On rafraîchit l’affichage
    renderTable();

    // On nettoie le formulaire pour le prochain livre
    clearForm();

    // Petit message pour l’utilisateur (comme l’ancien « C’est bon »)
    showMessage("C'est bon");
}

// Traduire la valeur brute du <select> en libellé lisible
function getTypeLabel(typeValue) {
    if (typeValue === "science-fiction") {
        return "Science-Fiction";
    }
    if (typeValue === "documentaire") {
        return "Documentaire";
    }
    return "Roman";
}

// Remet les champs du formulaire à zéro
function clearForm() {
    titleInput.value = "";
    authorInput.value = "";
    isbnInput.value = "";
    typeSelect.value = "science-fiction";
}

// AFFICHAGE DU TABLEAU (RENDER)
// Construit le tableau HTML à partir du tableau "database"
function renderTable() {
    // On vide d’abord l’ancien contenu
    tableBody.innerHTML = "";
    let count = 0;

    // On parcourt tous les livres non supprimés
    database.forEach((book) => {
        if (book.isDeleted) {
            return;
        }
        count += 1;

        // Création de la ligne <tr>
        const row = document.createElement("tr");

        // Colonne Num (#uid)
        const numCell = document.createElement("td");
        numCell.textContent = `#${book.uid}`;
        row.appendChild(numCell);

        // Colonne Info Livre (titre + auteur en italique)
        const infoCell = document.createElement("td");
        const titleElement = document.createElement("b");
        titleElement.textContent = book.name.toUpperCase();

        const authorElement = document.createElement("div");
        authorElement.innerHTML = `<i>${book.authorName}</i>`;

        infoCell.appendChild(titleElement);
        infoCell.appendChild(document.createElement("br"));
        infoCell.appendChild(authorElement);
        row.appendChild(infoCell);

        // Colonne Type (badge)
        const typeCell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "badge-type";
        badge.textContent = book.type;
        typeCell.appendChild(badge);
        row.appendChild(typeCell);

        // Colonne Détails (ISBN + date)
        const detailsCell = document.createElement("td");
        detailsCell.textContent = book.details;
        row.appendChild(detailsCell);

        // Colonne Opt (bouton de suppression)
        const optCell = document.createElement("td");
        const deleteButton = document.createElement("button");
        deleteButton.className = "btn-del";
        deleteButton.textContent = "X";

        // Quand on clique sur X, on supprime ce livre
        deleteButton.addEventListener("click", () => handleDelete(book.uid));

        optCell.appendChild(deleteButton);
        row.appendChild(optCell);

        // On ajoute la ligne dans le <tbody>
        tableBody.appendChild(row);
    });

    // On met à jour le compteur dans le titre "Inventaire (X)"
    counterSpan.textContent = String(count);

    // On applique à nouveau le filtre si l’utilisateur a déjà tapé quelque chose
    filterTable(searchInput.value);
}


// SUPPRESSION D’UN LIVRE
// Marque un livre comme supprimé et met à jour le tableau
function handleDelete(uid) {
    if (!confirm("Supprimer ?")) {
        return;
    }

    // On ne supprime pas physiquement l’objet,
    // on le marque simplement comme isDeleted = true
    database = database.map((book) =>
        book.uid === uid ? { ...book, isDeleted: true } : book
    );

    saveToStorage();
    renderTable();
}


// RECHERCHE / FILTRAGE DANS LE TABLEAU
// Affiche ou cache les lignes du tableau en fonction de la recherche
function filterTable(query) {
    const upperQuery = (query || "").toUpperCase();
    const rows = tableBody.getElementsByTagName("tr");

    Array.from(rows).forEach((row) => {
        // On cherche le texte dans la colonne "Info Livre"
        const infoCell = row.getElementsByTagName("td")[1];
        if (!infoCell) {
            return;
        }

        const text = infoCell.textContent || "";

        if (text.toUpperCase().includes(upperQuery)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

// MESSAGE UTILISATEUR
// Affiche un message temporaire en bas du formulaire
function showMessage(message) {
    messageZone.textContent = message;

    if (!message) {
        return;
    }

    // Le message disparaît après 3 secondes
    setTimeout(() => {
        messageZone.textContent = "";
    }, 3000);
}