
const boutons = document.querySelectorAll(".type-btn");
const formulaires = document.querySelectorAll(".register-form");

boutons.forEach(bouton => {

    bouton.addEventListener("click", () => {

        // Récupérer le type d'utilisateur
        const type = bouton.dataset.type;

        // Retirer active de tous les boutons
        boutons.forEach(btn => {
            btn.classList.remove("active");
        });

        // Activer le bouton sélectionné
        bouton.classList.add("active");

        // Masquer tous les formulaires
        formulaires.forEach(formulaire => {
            formulaire.classList.remove("active");
        });

        // Afficher le formulaire correspondant
        const formulaireActif = document.getElementById(type);

        formulaireActif.classList.add("active");

    });

});



let etudiantForm = document.querySelector('#etudiant')







etudiantForm.addEventListener('submit', async (e) => {
    e.preventDefault()

    let emailEtudiant = document.querySelector('.emailEtudiant').value
    let passwordEtudiant = document.querySelector('.passwordEtudiant').value
    
    try {

        const reponse = await axios.post(
            'http://localhost:3000/connexion/etudiant',
            {
                email: emailEtudiant,
                password: passwordEtudiant
            }
        );

        // Récupérer le token
        const token = reponse.data.token;

        // Stocker le token
        localStorage.setItem('token', token);

        // Redirection
        window.location.href = "PageEtudiant.html";

    } catch (error) {

        alert(error.response?.data?.message || "Erreur de connexion.");

    }

})




