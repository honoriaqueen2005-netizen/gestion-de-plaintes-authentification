async function verifierAcces() {

    const token = localStorage.getItem("token");

    console.log("Token récupéré :", token);

    if (!token) {
        window.location.href = "connexion.html";
        return;
    }

    try {
        const reponse = await axios.get(
            "http://localhost:3000/etudiant/page",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        console.log("Étudiant connecté :", reponse.data.utilisateur);

    } catch (error) {

        console.log("Erreur :", error.response?.data || error.message);

        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "connexion.html";
        }

    }
}

verifierAcces();