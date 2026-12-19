// Fonction appelée au clic : elle prépare une requête AJAX (cours ch.8, slides 67-80 : objet XMLHttpRequest, open(), onreadystatechange et send()).
function getData() {
    // Étape 1 : création de l'objet XMLHttpRequest.
    var httpRequest = new XMLHttpRequest();

    // Étape 2 : préparation d'une requête GET vers /getData.
    httpRequest.open("GET", "/getData", true);

    // Étape 3 : traitement de la réponse quand elle arrive.
    httpRequest.onreadystatechange = function () {
        // readyState 4 signifie que la réponse est entièrement reçue.
        if (httpRequest.readyState === 4 && httpRequest.status === 200) {
            // JSON.parse transforme le texte JSON en tableau JavaScript.
            var persons = JSON.parse(httpRequest.responseText);
            doAfficherData(persons);
        }
    };

    // Étape 4 : envoi de la requête au serveur.
    httpRequest.send();
}

// Affiche les personnes reçues sur la même page (cours ch.8, slides 62-65 : parser JSON puis parcourir les données et créer les lignes HTML).
function doAfficherData(persons) {
    var zone = document.getElementById("zone_data");
    zone.innerHTML = "";
    zone.appendChild(createTable(persons));
}

// Crée le tableau HTML et son en-tête.
function createTable(persons) {
    var table = document.createElement("table");
    table.border = "1";

    var header = table.insertRow();
    ["No", "Nom", "Prenom", "Points"].forEach(function (titre) {
        var th = document.createElement("th");
        th.innerText = titre;
        header.appendChild(th);
    });

    // Chaque personne est ajoutée dans une ligne.
    persons.forEach(function (person) {
        insertTow(table, person);
    });
    return table;
}

// Insère une ligne de données dans le tableau (le nom insertTow suit l'énoncé).
function insertTow(table, person) {
    var row = table.insertRow();
    [person.id, person.nom, person.prenom, person.points].forEach(function (value) {
        var cell = row.insertCell();
        cell.innerText = value;
    });
}
