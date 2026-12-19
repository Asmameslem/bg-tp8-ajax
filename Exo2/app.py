from flask import Flask, render_template
import json

app = Flask(__name__)

# Même liste que l'exercice 1 : elle permet de comparer MPA et SPA.
PERSONS = [
    {"id": 1, "nom": "JOHN", "prenom": "DOE", "points": 15},
    {"id": 2, "nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH", "points": 13}
]

# La route / retourne une seule page HTML (cours ch.8, slides 39-41 : une page HTML puis requête de données en SPA).
@app.route('/')
def index():
    return render_template('index.html')

# AJAX récupère cette route sans changer la page courante.
# json.dumps transforme la liste de dictionnaires en JSON (cours ch.8, slides 53-57 : format JSON et réponse application/json).
@app.route('/getData')
def getData():
    return json.dumps(PERSONS)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
