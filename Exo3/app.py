from flask import Flask, render_template, request, make_response, jsonify
from flaskext.mysql import MySQL

app = Flask(__name__)
mysql = MySQL()

# Configuration de MySQL reprise du TP7 (cours chapitre 7, connexion MySQL).
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)

# Endpoint GET : consultation de toutes les personnes (cours ch.8, slides 120-124 : route ressource, méthode GET et début de l’implémentation REST).
@app.route('/api/persons', methods=['GET'])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT id, nom, prenom, points FROM person")
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))
    return make_response(jsonify(json_data), 200)

# Endpoint POST : insertion d'une personne (cours ch.8, slides 121-125 : méthode POST pour INSERT et implémentation REST).
@app.route('/api/persons', methods=['POST'])
def insertPerson():
    nom = request.form['valNom']
    prenom = request.form['valPrenom']
    points = request.form['valPoints']
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT MAX(id) FROM person")
    max_id = cursor.fetchone()[0] or 0
    new_id = int(max_id) + 1
    # Requête paramétrée : elle protège les valeurs reçues du formulaire.
    cursor.execute("INSERT INTO person (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
                   (new_id, nom, prenom, points))
    conn.commit()
    cursor.close()
    # Le TP renvoie l'identifiant créé avec le statut 201 (cours ch.8, slides 122 et 125 : réponse 201 CREATED pour POST).
    return make_response(jsonify({'id': new_id}), 201)

# Endpoint PUT : mise à jour d'une personne identifiée par son id (cours ch.8, slides 120-126 : PUT pour UPDATE sur /persons/<id>).
@app.route('/api/persons/<int:id>', methods=['PUT'])
def updatePerson(id):
    nom = request.form['valNom']
    prenom = request.form['valPrenom']
    points = request.form['valPoints']
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
                   (nom, prenom, points, id))
    conn.commit()
    changed = cursor.rowcount
    cursor.close()
    if changed == 0:
        return make_response("Person not found or unchanged", 404)
    return make_response("Record updated", 200)

# Endpoint DELETE : suppression d'une personne (cours ch.8, slides 120-126 : DELETE pour supprimer une ressource identifiée).
@app.route('/api/persons/<int:id>', methods=['DELETE'])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))
    conn.commit()
    deleted = cursor.rowcount
    cursor.close()
    if deleted == 0:
        return make_response("Person not found", 404)
    return make_response("Record deleted", 204)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
