// Tableau global des personnes : il est rempli à partir du JSON retourné par Flask.
var persons = [];
var httpRequest;
var selectedEditId = null;

// Actualisation de l'interface sans rechargement de la page (cours ch.8, slides 45-49 et 67-80 : actualisation par requête AJAX).
function actualiser() { getPersons(); }

// GET /api/persons : récupération des données depuis le service REST.
function getPersons() {
    httpRequest = new XMLHttpRequest();
    httpRequest.open("GET", "/api/persons", true);
    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4 && httpRequest.status === 200) {
            persons = JSON.parse(httpRequest.responseText);
            doAfficherPersons(persons);
        }
    };
    httpRequest.send();
}

// Reconstruit le tableau et le résumé à chaque appel pour éviter les doublons.
function doAfficherPersons(data) {
    var body = document.getElementById("persons_body");
    body.innerHTML = "";
    var total = 0;
    data.forEach(function (person) {
        doInsertRowTable(person.id, person.nom, person.prenom, person.points);
        total += Number(person.points);
    });
    document.getElementById("pNblignes").innerText = data.length + " ligne(s)";
    document.getElementById("pTotal").innerText = "Total point(s)= " + total;
}

// Création des 6 colonnes de chaque ligne (cours ch.8, slides 65 et 80 : création et insertion des lignes HTML ; les colonnes sont définies par le TP).
function doInsertRowTable(id, nom, prenom, points) {
    var body = document.getElementById("persons_body");
    var row = body.insertRow();

    [id, nom, prenom, points].forEach(function (value) {
        var cell = row.insertCell();
        cell.innerText = value;
    });

    // Cinquième colonne : case à cocher utilisée par le bouton Supprimer.
    var cellSelect = row.insertCell();
    cellSelect.className = "col_chkbox";
    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "person_select";
    cellSelect.appendChild(checkbox);

    // Sixième colonne : bouton Edit associé à la ligne courante.
    var cellEdit = row.insertCell();
    cellEdit.className = "col_edit";
    var btnEdit = document.createElement("button");
    btnEdit.className = "btn-edit";
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () { editRow(btnEdit); };
    cellEdit.appendChild(btnEdit);
}

// Ajout AJAX POST : insertion dans MySQL puis actualisation de l'interface.
function doNewData() {
    var nom = document.getElementById("valNom").value.trim();
    var prenom = document.getElementById("valPrenom").value.trim();
    var points = document.getElementById("valPoints").value;
    if (!nom || !prenom || points === "") {
        alert("Veuillez remplir les trois champs.");
        return;
    }
    var data = "valNom=" + encodeURIComponent(nom) +
               "&valPrenom=" + encodeURIComponent(prenom) +
               "&valPoints=" + encodeURIComponent(points);
    var req = new XMLHttpRequest();
    req.open("POST", "/api/persons", true);
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    req.onreadystatechange = function () {
        if (req.readyState === 4 && req.status === 201) {
            document.getElementById("valNom").value = "";
            document.getElementById("valPrenom").value = "";
            document.getElementById("valPoints").value = "";
            actualiser();
        } else if (req.readyState === 4 && req.status >= 400) {
            alert("Erreur lors de l'ajout : " + req.responseText);
        }
    };
    req.send(data);
}

// Suppression en base : DELETE /api/persons/<id> (cours ch.8, slides 121-123 et 126 : méthode DELETE et endpoint REST).
function deletePerson(id) {
    var req = new XMLHttpRequest();
    req.open("DELETE", "/api/persons/" + id, true);
    req.onreadystatechange = function () {
        if (req.readyState === 4 && (req.status === 204 || req.status === 200)) {
            actualiser();
        } else if (req.readyState === 4 && req.status >= 400) {
            alert("Erreur lors de la suppression de l'ID " + id);
        }
    };
    req.send();
}

// Parcourt les cases cochées et demande la suppression de chaque personne.
function deleteRow() {
    var rows = document.getElementById("persons_body").rows;
    var idsToDelete = [];
    for (var i = 0; i < rows.length; i++) {
        if (rows[i].querySelector(".person_select").checked) {
            idsToDelete.push(parseInt(rows[i].cells[0].innerText, 10));
        }
    }
    if (idsToDelete.length === 0) {
        alert("Sélectionnez au moins une ligne.");
        return;
    }
    // Les requêtes DELETE sont envoyées séparément pour chaque identifiant sélectionné.
    idsToDelete.forEach(function (id) { deletePerson(id); });
}

// Affiche le formulaire d'édition et le remplit avec les valeurs de la ligne (interface d’édition propre au TP ; le cours ch.8 présente le DOM et la manipulation HTML aux slides 65-66 et 80).
function editRow(button) {
    var row = button.parentNode.parentNode;
    selectedEditId = parseInt(row.cells[0].innerText, 10);

    document.getElementById("form_container").hidden = true;
    document.getElementById("edit_container").hidden = false;

    document.getElementById("form_edit_id").value = row.cells[0].innerText;
    document.getElementById("form_edit_nom").value = row.cells[1].innerText;
    document.getElementById("form_edit_prenom").value = row.cells[2].innerText;
    document.getElementById("form_edit_points").value = row.cells[3].innerText;
}

// Annulation : on masque le formulaire d'édition et on réaffiche celui d'ajout (interface d’édition propre au TP ; manipulation du DOM : cours ch.8, slides 65-66 et 80).
function annulerEdit() {
    document.getElementById("edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
    selectedEditId = null;
}

// PUT /api/persons/<id> : enregistre les nouvelles valeurs (cours ch.8, slides 121-126 : méthode PUT pour UPDATE ; détail AJAX/DOM aux slides 67-80).
function doEditData() {
    var id = document.getElementById("form_edit_id").value;
    var nom = document.getElementById("form_edit_nom").value.trim();
    var prenom = document.getElementById("form_edit_prenom").value.trim();
    var points = document.getElementById("form_edit_points").value;
    if (!id || !nom || !prenom || points === "") {
        alert("Veuillez remplir tous les champs.");
        return;
    }
    var data = "valNom=" + encodeURIComponent(nom) +
               "&valPrenom=" + encodeURIComponent(prenom) +
               "&valPoints=" + encodeURIComponent(points);
    var req = new XMLHttpRequest();
    req.open("PUT", "/api/persons/" + id, true);
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    req.onreadystatechange = function () {
        if (req.readyState === 4 && req.status === 200) {
            annulerEdit();
            actualiser();
        } else if (req.readyState === 4 && req.status >= 400) {
            alert("Erreur lors de la modification : " + req.responseText);
        }
    };
    req.send(data);
}

// Affiche les objets dans la console du navigateur (outil de débogage JavaScript ; pas de slide spécifique dans le cours ch.8).
function consoleTableau() { console.table(persons); }

// Au chargement de la page, les données sont affichées automatiquement (cours ch.8, slides 45-49 et 67-80 : chargement des données avec AJAX).
function init() { getPersons(); }
