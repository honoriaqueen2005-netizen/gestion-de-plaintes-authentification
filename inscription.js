
let etudiantForm = document.querySelector('#etudiant');

etudiantForm.addEventListener('submit', async (e) => {

    e.preventDefault();

    let emailEtudiant = document.querySelector('.emailEtudiant').value;
    let passwordEtudiant = document.querySelector('.passwordEtudiant').value;

    let data = {
        email: emailEtudiant,
        password: passwordEtudiant
    };

    try {

        // Envoyer les données au serveur
        const response = await axios.post(
            'http://localhost:3000/inscription/etudiant',
            data
        );

        // Récupérer le token
        const token = response.data.token;

        // Stocker le token
        localStorage.setItem('token', token);

        console.log("Inscription réussie :", response.data.utilisateur);

        // Redirection
        window.location.href = "PageEtudiant.html";

    } catch (error) {

        console.log("Erreur :", error.response?.data || error.message);

    }

});
