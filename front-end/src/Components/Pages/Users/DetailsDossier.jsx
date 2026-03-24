import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios';
import styles from "./DetailsDossier.module.css";

function DetailsDossier() {
    const { id_dossier } = useParams();
    const user = JSON.parse(localStorage.getItem("user"));
    const [dossier, setDossier] = useState([]);
    const [services, setServices] = useState([]);
    const [regions, setRegions] = useState([]);
    const [villes, setVilles] = useState([]);
    const [dossierDoc, setDossierDoc] = useState([]);
    const [documents, setDocuments] = useState([]);
    const navigate = useNavigate();
    

    useEffect(() => {
        axios.post("http://localhost/App/back-end/get_Dossier_Id.php", { id: id_dossier })
            .then(res => setDossier(Array.isArray(res.data) ? res.data : [res.data]))
            .catch(err => console.error(err));
    }, [id_dossier]);

    useEffect(() => {
        axios.get("http://localhost/App/back-end/getServices.php")
            .then(res => setServices(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        axios.get("http://localhost/App/back-end/getRegion.php")
            .then(res => setRegions(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        axios.get("http://localhost/App/back-end/getVille.php")
            .then(res => setVilles(res.data))
            .catch(err => console.error(err));
    }, []);

    const regionFiltered = regions.find(r => Number(r.id) === Number(user.region));
    const villesFiltered = villes.find(v => Number(v.id) === Number(user.ville));

    useEffect(() => {
        axios.post("http://localhost/App/back-end/get_Dossier_doc.php", { id: id_dossier })
            .then(res => setDossierDoc(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        if (dossier.length > 0) {
            axios.post("http://localhost/App/back-end/getDoc_parService.php", { id: dossier[0].id_service })
                .then(res => setDocuments(res.data))
                .catch(err => console.error(err));
        }
    }, [dossier]);

    return (
        <div className={styles.container}>

            {/* Agriculteur */}
            <div className={styles.card}>
                <h2 className={styles.title}>Informations Agriculteur</h2>

                <div className={styles.grid}>
                    <p><strong>CIN:</strong> {user.cin}</p>
                    <p><strong>Nom:</strong> {user.nom}</p>
                    <p><strong>Prénom:</strong> {user.prenom}</p>
                    <p><strong>Date Naissance:</strong> {user.dateNaissance}</p>
                    <p><strong>Region:</strong> {regionFiltered?.region}</p>
                    <p><strong>Ville:</strong> {villesFiltered?.ville}</p>
                    <p><strong>Téléphone:</strong> {user.telephone}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                </div>
            </div>

            {/* Dossier */}
            <div className={styles.card}>
                <h2 className={styles.title}>Informations Dossier</h2>

                {dossier.map(d => {
                        const service = services.find(s => Number(s.id_service) === Number(d.id_service));

                        return (
                            <div key={d.id_dossier} className={styles.dossierBox}>
                            <p><strong>ID:</strong> {d.id_dossier}</p>
                            <p><strong>Service:</strong> {service?.nom_service}</p>

                            <p>
                                <strong>Statut: </strong>
                                <span className={`${styles.status} 
                                ${d.statut?.toLowerCase() === "accepte" ? styles.accepted :
                                d.statut?.toLowerCase() === "refuse" ? styles.refused :
                                d.statut?.toLowerCase() === "en cours" ? styles.inprogress :
                                styles.pending}`}>
                                {d.statut}
                                </span>
                            </p>
                            {d.commentaire && (
                                <div className={styles.commentText}>
                                💬 {d.commentaire}
                                </div>
                            )}

                            </div>
                        );
})}
            </div>

            {/* Documents */}
            <div className={styles.card}>
                <h2 className={styles.title}>Documents</h2>

                <div className={styles.docsGrid}>
                    {documents.map(doc => {
                        const uploaded = dossierDoc.find(dc => Number(dc.id_document) === Number(doc.id_document));

                        return (
                            <div key={doc.id_document} className={styles.docItem}>
                                <p>{doc.nom_document}</p>

                                {uploaded ? (
                                    <img 
                                        src={`http://localhost/App/back-end/${uploaded.fichier}`} 
                                        alt={doc.nom_document} 
                                        onClick={() => window.open(`http://localhost/App/back-end/${uploaded.fichier}`, "_blank")}
                                        style={{ cursor: 'pointer' }}
                                    />
                                ) : (
                                    <span className={styles.notFound}>Non fourni</span>
                                )}
                                <button className={styles.editBtn}>Modifier</button>
                            </div>
                        )
                    })}
                </div>
            </div>

            <button onClick={() => navigate(-1)} className={styles.btn}>
                ← Retour
            </button>
           <button className={styles.deleteBtn}>Supprimer Dossier</button>
        </div>
    )
}

export default DetailsDossier;