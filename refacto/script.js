// Clés et état global
const STORAGE_KEY = "biblio_items";

// ----------------------
// Utilitaires localStorage
// ----------------------

function chargerLivres() {
    const brut = localStorage.getItem(STORAGE_KEY);
    if (!brut) return [];
    try {
        const data = JSON.parse(brut);
        return Array.isArray(data) ? data : [];
    } catch (e) {
        console.error("Erreur de parsing localStorage :", e);
        return [];
    }
}

function sauvegarderLivres(livres) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(livres));
}

// ----------------------
// Affichage des messages
// ----------------------

function afficherMessage(texte, type = "success") {
    const zone = document.getElementById("message");
    zone.textContent = texte || "";
    zone.classList.remove("error", "success");
    if (texte) {
        zone.classList.add(type);
    }
}

// ----------------------
// Rendu du tableau
// ----------------------

function renderTable(livres, filtre = "") {
    const tbody = document.getElementById("liste-livres");
    const spanNb = document.getElementById("nb-livres");
    tbody.innerHTML = "";

    const terme = filtre.trim().toLowerCase();

    const livresFiltres = livres.filter(l => {
        if (!terme) return true;
        return (
            (l.titre && l.titre.toLowerCase().includes(terme)) ||
            (l.auteur && l.auteur.toLowerCase().includes(terme))
        );
    });

    spanNb.textContent = livresFiltres.length.toString();

    livresFiltres.forEach((livre, index) => {
        const tr = document.createElement("tr");

        // Num
        const tdNum = document.createElement("td");
        tdNum.textContent = (index + 1).toString();
        tr.appendChild(tdNum);

        // Info Livre
        const tdInfo = document.createElement("td");
        tdInfo.innerHTML =
            `<strong>${escapeHtml(livre.titre || "")}</strong><br>` +
            `<small>${escapeHtml(livre.auteur || "")}</small>`;
        tr.appendChild(tdInfo);

        // Type (Catégorie)
        const tdType = document.createElement("td");
        const badge = document.createElement("span");
        badge.classList.add("badge");
        if (livre.categorie === "Science-Fiction") {
            badge.classList.add("scifi");
        } else if (livre.categorie === "Documentaire") {
            badge.classList.add("doc");
        } else if (livre.categorie === "Roman") {
            badge.classList.add("roman");
        }
        badge.textContent = livre.categorie || "";
        tdType.appendChild(badge);
        tr.appendChild(tdType);

        // Détails
        const tdDetails = document.createElement("td");
        tdDetails.innerHTML =
            `ISBN : ${escapeHtml(livre.isbn || "")}<br>` +
            `Ajouté le : ${escapeHtml(livre.date || "")}`;
        tr.appendChild(tdDetails);

        // Opt (supprimer)
        const tdOpt = document.createElement("td");
        const btnSuppr = document.createElement("button");
        btnSuppr.textContent = "Supprimer";
        btnSuppr.className = "opt-btn";
        btnSuppr.addEventListener("click", () => supprimerLivre(livre.id));
        tdOpt.appendChild(btnSuppr);
        tr.appendChild(tdOpt);

        tbody.appendChild(tr);
    });
}

// ----------------------
// Actions
// ----------------------

function ajouterLivre() {
    const titreInput = document.getElementById("titre");
    const auteurInput = document.getElementById("auteur");
    const catSelect = document.getElementById("categorie");
    const isbnInput = document.getElementById("isbn");

    const titre = titreInput.value.trim();
    const auteur = auteurInput.value.trim();
    const categorie = catSelect.value;
    const isbn = isbnInput.value.trim();

    // Même type de validations que ton code d'origine
    if (!titre) {
        alert("Erreur Titre");
        afficherMessage("Le titre est obligatoire.", "error");
        return;
    }
    if (!auteur) {
        alert("Erreur Auteur");
        afficherMessage("L'auteur est obligatoire.", "error");
        return;
    }
    if (!isbn) {
        alert("Erreur ISBN");
        afficherMessage("Le code ISBN est obligatoire.", "error");
        return;
    }

    const livres = chargerLivres();

    // Générer un id simple : max(id) + 1
    const maxId = livres.reduce((max, l) => (l.id > max ? l.id : max), 0);
    const nouvelId = maxId + 1;

    const maintenant = new Date();
    const dateStr = maintenant.toLocaleDateString("fr-CA"); // AAAA-MM-JJ

    const livre = {
        id: nouvelId,
        titre,
        auteur,
        categorie,
        isbn,
        date: dateStr,
        deleted: false
    };

    livres.push(livre);
    sauvegarderLivres(livres);

    // Réinitialiser les champs
    titreInput.value = "";
    auteurInput.value = "";
    isbnInput.value = "";

    afficherMessage("C'est bon", "success");
    renderTable(livres, document.getElementById("recherche").value);
}

function supprimerLivre(id) {
    const livres = chargerLivres();
    const index = livres.findIndex(l => l.id === id);
    if (index === -1) return;

    // Suppression "douce" (soft delete) comme ton code (on pourrait retirer, mais on garde deleted)
    livres[index].deleted = true;

    // On garde uniquement les livres non supprimés dans l'affichage
    const livresActifs = livres.filter(l => !l.deleted);
    sauvegarderLivres(livres);

    renderTable(livresActifs, document.getElementById("recherche").value);
}

function raz() {
    if (!confirm("Voulez-vous vraiment tout effacer ?")) return;
    localStorage.removeItem(STORAGE_KEY);
    afficherMessage("Inventaire réinitialisé.", "success");
    renderTable([], "");
    document.getElementById("recherche").value = "";
}

// ----------------------
// Recherche
// ----------------------

function gererRecherche() {
    const filtre = document.getElementById("recherche").value;
    const livres = chargerLivres().filter(l => !l.deleted);
    renderTable(livres, filtre);
}

// ----------------------
// Sécurité basique pour le HTML
// ----------------------

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ----------------------
// Initialisation
// ----------------------

document.addEventListener("DOMContentLoaded", () => {
    const btnEnregistrer = document.getElementById("btn-enregistrer");
    const btnRaz = document.getElementById("btn-raz");
    const inputRecherche = document.getElementById("recherche");

    btnEnregistrer.addEventListener("click", ajouterLivre);
    btnRaz.addEventListener("click", raz);
    inputRecherche.addEventListener("input", gererRecherche);

    // Au chargement : afficher les livres déjà en mémoire
    const livres = chargerLivres().filter(l => !l.deleted);
    renderTable(livres, "");
});