import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from 'react-router-dom';
import styles from "./Dossier.module.css";

function Dossiers() {
  const [demandes, setDemandes] = useState([]);
  const [services, setServices] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    axios.post("http://localhost/App/back-end/Suivi_Demandes.php", { CIN: user.cin })
      .then(res => setDemandes(Array.isArray(res.data) ? res.data : [res.data]))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    axios.get("http://localhost/App/back-end/getServices.php")
      .then(res => setServices(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className={styles.suiviContainer}>
      <table className={styles.suiviTable}>
        <thead>
          <tr>
            <th>Id Dossier</th>
            <th>CIN</th>
            <th>Nom Service</th>
            <th>Date Dépot</th>
            <th>Status</th>
            <th>Voir</th>
          </tr>
        </thead>

        <tbody>
          {demandes.map(d => {
            const service = services.find(
              s => Number(s.id_service) === Number(d.id_service)
            );

            return (
              <tr key={d.id_dossier}>
                <td data-label="Id Dossier">{d.id_dossier}</td>
                <td data-label="CIN">{d.CIN}</td>
                <td data-label="Nom Service">
                  {service ? service.nom_service : "En attente"}
                </td>
                <td data-label="Date Dépot">{d.date_depot}</td>
                <td data-label="Status">
                <span className={`${styles.status} 
                    ${d.statut?.toLowerCase() === "accepte" ? styles.accepted :
                      d.statut?.toLowerCase() === "Refuse" ? styles.refused :
                        d.statut?.toLowerCase() === "en cours" ? styles.inprogress :
                          styles.pending}`}>
                    {d.statut}
                  </span>
                </td>
                <td data-label="Voir">
                  <button
                    className={styles.voir}
                    onClick={() =>
                      navigate(`/${user.cin}/DetailsDossier/${d.id_dossier}`)
                    }
                  >
                    <FontAwesomeIcon icon={faEye} style={{ color: "green" }} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Dossiers;