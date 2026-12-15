from flask import Flask, render_template

app = Flask(__name__)

# Liste de démonstration demandée dans l'exercice 1 (cours ch.8, slides 38-41 : différence MPA/SPA ; route Flask = mise en œuvre du TP).
PERSONS = [
    {"id": 1, "nom": "JOHN", "prenom": "DOE", "points": 15},
    {"id": 2, "nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH", "points": 13}
]

# Route d'accueil : elle affiche la première page HTML (cours ch.8, slides 38-41 : différence MPA/SPA ; route Flask = mise en œuvre du TP).
@app.route('/')
def index():
    return render_template('index.html')

# Route classique : le navigateur change de page pour afficher les personnes.
@app.route('/getData')
def getData():
    return render_template('data.html', persons=PERSONS)

# Démarrage du serveur Flask sur le port demandé (cours ch.8, slides 38-41 : différence MPA/SPA ; route Flask = mise en œuvre du TP).
if __name__ == '__main__':
    app.run(debug=True, port=5000)
