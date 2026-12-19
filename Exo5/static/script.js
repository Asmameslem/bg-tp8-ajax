// Variables globales utilisées pour conserver les données reçues par AJAX.
var persons = [];
var httpRequest;

// Actualiser appelle la route GET sans recharger la page (cours ch.8, slides 45-49 et 67-80 : événement, requête AJAX et XMLHttpRequest).
function actualiser() { getPersons(); }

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

// Reconstruit le tableau à chaque actualisation afin d'éviter les doublons (cours ch.8, slides 62-65 et 80 : parser JSON, parcourir les données et construire les lignes HTML).
function doAfficherPersons(data) {
    var body = document.getElementById("persons_body");
    body.innerHTML = "";
    var total = 0;
    data.forEach(function (person) {
        doInsert(person.id, person.nom, person.prenom, person.points);
        total += Number(person.points);
    });
    document.getElementById("pNblignes").innerText = data.length + " ligne(s)";
    document.getElementById("pTotal").innerText = "Total point(s)= " + total;
}

// Insère une ligne avec son id et ses données (cours ch.8, slides 65 et 80 : création des lignes HTML à partir des données reçues).
function doInsert(id, nom, prenom, points) {
    var body = document.getElementById("persons_body");
    var row = body.insertRow();
    [id, nom, prenom, points].forEach(function (value) {
        var cell = row.insertCell();
        cell.innerText = value;
    });
}

// Ajout via AJAX POST (cours ch.8, slides 67-80 : XMLHttpRequest ; slides 121-125 : POST pour INSERT).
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
        }
    };
    req.send(data);
}

// Fonction demandée pour afficher le tableau dans la console du navigateur.
function consoleTableau() { console.table(persons); }

// Chargement automatique des personnes à l'ouverture de / (cours ch.8, slides 45-49 et 67-80 : chargement des données avec AJAX).
function init() { getPersons(); }
