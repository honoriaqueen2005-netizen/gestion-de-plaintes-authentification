const express = require('express')
const crypto = require('crypto')
const cors = require('cors')
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express()
const SECRET_KEY = "ma_cle_secrete_tres_longue";

app.use(cors())
app.use(express.json())

const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gestion_plaintes_authentification',
    waitForConnections: true,
    connectionLimit: 10
});



app.post("/inscription/etudiant", async (req, res) => {

    try {

        const { email, password } = req.body;

        // 1. Vérifier si l'email existe déjà
        const [utilisateurExiste] = await db.execute(
            "SELECT id_etudiant FROM users_etudiants WHERE email = ?",
            [email]
        );

        if (utilisateurExiste.length > 0) {
            return res.status(409).json({
                message: "Cet email existe déjà."
            });
        }

        // 2. Hasher le mot de passe
        const motDePasseHash = await bcrypt.hash(password, 10);

        // 3. Insérer l'étudiant
        const [resultat] = await db.execute(
            `INSERT INTO users_etudiants (email, password)
             VALUES (?, ?)`,
            [email, motDePasseHash]
        );

        // 4. Récupérer l'identifiant généré
        const utilisateur = {
            id_etudiant: resultat.insertId,
            email: email
        };

        // 5. Générer le token
        const token = jwt.sign(
            {
                id: utilisateur.id_etudiant,
                email: utilisateur.email
            },
            SECRET_KEY,
            {
                expiresIn: "2h"
            }
        );

        // 6. Envoyer la réponse
        return res.status(201).json({

            message: "Inscription réussie !",

            token: token,

            utilisateur: utilisateur

        });

    } catch (error) {

        console.error("Erreur inscription :", error);

        return res.status(500).json({
            message: "Erreur lors de l'inscription."
        });

    }

});






app.post("/connexion/etudiant", async (req, res) => {

    try {

        // 1. Récupérer les informations
        const { email, password } = req.body;

        // 2. Rechercher l'utilisateur
        const [utilisateurs] = await db.execute(
            "SELECT * FROM users_etudiants WHERE email = ?",
            [email]
        );

        // 3. Vérifier si l'utilisateur existe
        if (utilisateurs.length === 0) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect."
            });
        }

        const utilisateur = utilisateurs[0];

        // 4. Comparer les mots de passe
        const motDePasseCorrect = await bcrypt.compare(
            password,
            utilisateur.password
        );

        if (!motDePasseCorrect) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect."
            });
        }

        // 5. Générer le token
        const token = jwt.sign(
            {
                id: utilisateur.id_etudiant,
                email: utilisateur.email,
                
            },
            SECRET_KEY,
            {
                expiresIn: "2h"
            }
        );

        // 6. Envoyer UNE SEULE réponse
        return res.status(200).json({

            message: "Connexion réussie !",

            token: token,

            utilisateur: {
                id: utilisateur.id_etudiant,
                email: utilisateur.email,
                
            }

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Erreur lors de la connexion."
        });

    }

});








function verifierToken(req, res, next) {

    console.log("Middleware appelé !");

    const authorization = req.headers.authorization;

    console.log("Authorization :", authorization);


    if (!authorization) {
        return res.status(401).json({
            message: "Accès refusé. Connectez-vous."
        });
    }

    const token = authorization.split(" ")[1];

    try {

        const utilisateur = jwt.verify(token, SECRET_KEY);

        req.utilisateur = utilisateur;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Token invalide ou expiré."
        });

    }

}

app.get("/etudiant/page", verifierToken, (req, res) => {

    res.json({
        message: "Bienvenue sur ton espace étudiant !",
        utilisateur: req.utilisateur
    });

});


app.listen(3000, () => {
    console.log('Server is running on port 3000')
})