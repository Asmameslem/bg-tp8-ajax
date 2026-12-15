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

# Page SPA : le serveur renvoie uniquement la structure HTML (cours ch.8, slides 39-41 et 43 : page unique et principe SPA/AJAX).
@app.route('/')
def index():
    return render_template('index.html')

# Les quatre endpoints REST sont conservés depuis l'exercice 3.
@app.route('/api/persons', methods=['GET'])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT id, nom, prenom, points FROM person")
    rows = cursor.fetchall()
    headers = [x[0] for x in cursor.description]
    cursor.close()
    return make_response(jsonify([dict(zip(headers, row)) for row in rows]), 200)

@app.route('/api/persons', methods=['POST'])
def insertPerson():
    nom, prenom, points = request.form['valNom'], request.form['valPrenom'], request.form['valPoints']
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT MAX(id) FROM person")
    new_id = int(cursor.fetchone()[0] or 0) + 1
    cursor.execute("INSERT INTO person (id, nom, prenom, points) VALUES (%s,%s,%s,%s)",
                   (new_id, nom, prenom, points))
    conn.commit()
    cursor.close()
    return make_response(jsonify({'id': new_id}), 201)

@app.route('/api/persons/<int:id>', methods=['PUT'])
def updatePerson(id):
    nom, prenom, points = request.form['valNom'], request.form['valPrenom'], request.form['valPoints']
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
                   (nom, prenom, points, id))
    conn.commit()
    count = cursor.rowcount
    cursor.close()
    return make_response("Record updated" if count else "Person not found or unchanged",
                         200 if count else 404)

@app.route('/api/persons/<int:id>', methods=['DELETE'])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))
    conn.commit()
    count = cursor.rowcount
    cursor.close()
    return make_response("Record deleted" if count else "Person not found",
                         204 if count else 404)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
