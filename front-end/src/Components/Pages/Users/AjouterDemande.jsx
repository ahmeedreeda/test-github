import axios from 'axios';
import React, { useEffect, useState } from 'react';
import styles from './AjouterDemande.module.css';

function AjouterDemande() {
    const [services, setServices] = useState([]);
    const [idService, setIdService] = useState("");
    const [documents, setDocuments] = useState([]);
    const [message, setMessage] = useState();
    const [success, setSuccess] = useState();
    const [show, setShow] = useState(false);
    const [showCreerDossier, setShowCreerDossier] = useState(true);
    const [files, setFiles] = useState({});
    const [dossierId, setDossierId] = useState(null);

    const user = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
                setSuccess(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleFile = (e, id_document) => {
        const file = e.target.files[0];
        setFiles(prev => ({
            ...prev,
            [id_document]: file
        }));
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if(!dossierId){
            alert("Dossier non créé !");
            return;
        }

        const formData = new FormData();
        formData.append("id_dossier", dossierId);
        Object.keys(files).forEach(id_document => {
            formData.append("documents[]", files[id_document]);
            formData.append("id_documents[]", id_document);
        });

        try {
            const res = await axios.post("http://localhost/App/back-end/upload.php", formData);
            alert(res.data.message);
            setMessage(res.data.message);
            setSuccess(res.data.success);
        } catch(error){
            console.error(error);
        }
        setShow(false);
        setShowCreerDossier(true);
    };

    useEffect(() => {
        axios.get("http://localhost/App/back-end/getServices.php")
            .then(res => setServices(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        if(idService){
            axios.post("http://localhost/App/back-end/getDoc_parService.php", { id: idService })
                .then(res => setDocuments(res.data))
                .catch(err => console.error(err));
        } else {
            setDocuments([]);
        }
    }, [idService]);

    const handleChangeServices = (e) => setIdService(e.target.value);

    const creerDossier = async () => {
        if(!idService){
            alert("Choisir Votre service !!");
            return;
        }
        try {
            const res = await axios.post("http://localhost/App/back-end/CreerDossier.php", {
                CIN: user.cin,
                idService: idService
            });

            alert(res.data.message);
            if(res.data.success){
                setDossierId(res.data.id_dossier);
                setShow(true);
                setShowCreerDossier(false);
            }
        } catch(err){
            console.error(err);
        }
    };

    return (
        <div className={styles.ajouterDossierContainer}>
            {message && (
                <div className={success ? styles.alertSuccess : styles.alertDanger}>
                    {message}
                </div>
            )}

            <h2>Choisir un service</h2>
            <div className={styles.selectContainer}>
                <select 
                    className={styles.formSelect} 
                    value={idService || ""} 
                    onChange={handleChangeServices}
                >
                    <option value="">Choisir un service</option>
                    {services.map(service => (
                        <option key={service.id_service} value={service.id_service}>
                            {service.nom_service}
                        </option>
                    ))}
                </select>
            </div>

            {showCreerDossier && (
                <button className={styles.btnSuccess} onClick={creerDossier}>
                    Creer votre dossier
                </button>
            )}

            {show && documents.length > 0 && (
                <form 
                    onSubmit={handleUpload} 
                    className={`${styles.form} ${show ? styles.show : ''}`} // animation class
                >
                    <h3>Documents requis pour ce service:</h3>
                    {documents.map(doc => (
                        <div key={doc.id_document} className={styles.formGroup}>
                            <label className={styles.formLabel}>{doc.nom_document}</label>
                            <input
                                type="file"
                                className={styles.formControl}
                                onChange={(e) => handleFile(e, doc.id_document)}
                                required
                            />
                        </div>
                    ))}
                    <button type="submit" className={styles.btnPrimary}>
                        Soumettre la demande
                    </button>
                </form>
            )}
        </div>
    );
}

export default AjouterDemande;