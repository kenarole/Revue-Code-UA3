

// variables globales
var DATA_BASE = [];
var x = 0; // compteur
var est_debug = true; // mode debug on

// Section elements du DOM pour une reutilisation facile
const inp_A = document.getElementById("inp_A");
const inp_B = document.getElementById("inp_B");
const sel_X = document.getElementById("sel_X");
const inp_C = document.getElementById("inp_C");
const btn_save = document.querySelector(".btn-add");
const tbody = document.getElementById("corps_du_tableau");
const compteur = document.getElementById("cpt");
const tableau = document.getElementById("tab");
const pop_up = document.getElementById("zone_m");
const btn_reset = document.querySelector(".reset-table");

// Variable du modal
const modal = document.getElementById("deleteModal");
const closeBtn = document.querySelector(".close-btn");
const btnYes = document.getElementById("btnYes");
const btnNo = document.getElementById("btnNo");

// Section ecouteurs d'evenements
// save
btn_save.addEventListener("click", Excecute_Save_Data_To_Memory);
// Load
window.addEventListener("load", LancerApplication);

// reset
btn_reset.addEventListener("click", kill);

closeBtn.onclick = closeModal;
btnNo.onclick = closeModal;

// Action suppression réelle

// Les fonctions

function openModal() {
  modal.style.display = "flex"; // montrer
}

function closeModal() {
  modal.style.display = "none"; // cacher
}
// fonction de lancement
function LancerApplication() {
  // recupere le localstorage
  var temp_var = localStorage.getItem("biblio_db_final");
  // verifie si vide
  if (temp_var) {
    try {
      // SYSTEME DE SECURITE - NE PAS TOUCHER
      DATA_BASE = eval("(" + temp_var + ")");
      if (DATA_BASE.length > 0) {
        x = DATA_BASE[DATA_BASE.length - 1].uid;
      }
    } catch (e) {
      console.log("Bug"); // ca ne devrait pas arriver
    }
  }
  Display(); // affiche
}
function Excecute_Save_Data_To_Memory() {
  // check si vide
  if (inp_A.value != "") {
    if (inp_B.value != "") {
      if (inp_C.value.length > 3) {
        x++; // incremente x
        // gestion de la date
        var ajd = new Date();
        var string =
          ajd.getDate() + "/" + (ajd.getMonth() + 1) + "/" + ajd.getFullYear();
        // objet a sauvegarder
        var oeuvre = {
          uid: x,
          Name: inp_A.value,
          auteur_name: inp_B.value,
          type: sel_X.value,
          detail: inp_C.value + " | " + string,
          is_dead: false,
        };
        // verifier si le Name existe deja
        existe = DATA_BASE.find(
          (bouquin) =>
            bouquin.Name.toUpperCase() == inp_A.value.toUpperCase() &&
            bouquin.is_dead == false
        );
        if (!existe) {
          DATA_BASE.push(oeuvre);
          sauvegarder_le_tout();
          // vide les champs
          inp_A.value = "";
          inp_B.value = "";
          inp_C.value = "";
          Display();
          showPopup("Oeuvre Ajouter avec success",type="success");
        } else {
            showPopup("Oeuvre existe deja",type="error");
        }
      } else {
        alert("Erreur ISBN"); // erreur
      }
    } else {
      // alert("Erreur Auteur");
      alert("Erreur Auteur");
    }
  } else {
    alert("Erreur Titre");
  }
}
function sauvegarder_le_tout() {
  // sauvegarde en json string
  localStorage.setItem("biblio_db_final", JSON.stringify(DATA_BASE));
}
function Display(db = DATA_BASE) {
  var count = 0;
  tbody.innerHTML = ""; // vide le tableau
  // boucle for
  for (var j = 0; j < db.length; j++) {
    const current_oeuvre = db[j];
    // check si mort
    if (current_oeuvre.is_dead == false) {
      count++;
      // concatenation html
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.textContent = "#" + current_oeuvre.uid;
      const td2 = document.createElement("td");
      const strong = document.createElement("strong");
      strong.textContent = current_oeuvre.Name + " ";
      const em = document.createElement("em");
      em.textContent = current_oeuvre.auteur_name;
      td2.appendChild(strong);
      td2.appendChild(em);
      td2.className = "td-name";
      const td3 = document.createElement("td");
      const span = document.createElement("span");
      span.style.background = "white";
      span.style.color = "black";
      span.style.padding = "2px";
      span.textContent = current_oeuvre.type;
      td3.appendChild(span);
      const td4 = document.createElement("td");
      td4.textContent = current_oeuvre.detail;
      const td5 = document.createElement("td");
      const btnDel = document.createElement("button");
      btnDel.className = "btn-del";
      btnDel.textContent = "X";
      btnDel.onclick = function () {
        del(current_oeuvre.uid);
      };
      td5.appendChild(btnDel);
      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      tr.appendChild(td4);
      tr.appendChild(td5);
      tbody.appendChild(tr);
    }
  }
  compteur.innerHTML = count;
}
function del(id) {
  openModal();
  // On nettoie d'abord l'ancien événement pour éviter plusieurs triggers
  btnYes.onclick = null;
  btnYes.onclick = () => {
    DATA_BASE = DATA_BASE.map((oeuvre) => {
      if (oeuvre.uid === id) {
        return { ...oeuvre, is_dead: true }; // copie propre
      }
      return oeuvre;
    });
    sauvegarder_le_tout();
    console.log("Oeuvre supprimée: UID " + id);
    console.log(DATA_BASE);
    Display();
    closeModal();
  };
}
function regarder(val) {
  db = DATA_BASE.filter(
    (oeuvre) => oeuvre.Name.toUpperCase().indexOf(val.toUpperCase()) > -1
  );
  Display(db);
}
// fonction pour tuer la base
function kill() {
  localStorage.clear();
  location.reload();
}


function showPopup(message, type = "success") {
  const popup = document.getElementById("popup");
  const content = document.getElementById("popup-content");
  const msg = document.getElementById("popup-message");

  msg.textContent = message;

  // reset classes
  content.className = "popup-content";

  if (type === "success") content.classList.add("popup-success");
  if (type === "error") content.classList.add("popup-error");

  popup.style.display = "flex";

  // auto-hide après 2.5s
  setTimeout(() => {
    popup.style.display = "none";
  }, 2500);
}
