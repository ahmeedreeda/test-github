import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './ProfileUser.module.css';
import SignUpError from '../../Alerts/SignUpError';
import SingUpSuccess from '../../Alerts/SingUpSuccess';

function ProfileUser() {
  const navigate = useNavigate();
  const [disable, setDisable] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));
  const [regions, setRegions] = useState([]);
  const [villes, setVilles] = useState([]);
  const [formData, setFormData] = useState(user || {});
  const [message, setMessage] = useState();
  const [success, setSuccess] = useState();

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    axios.get("http://localhost/App/back-end/getRegion.php")
      .then(res => setRegions(res.data))
      .catch(err => console.error(err));
    axios.get("http://localhost/App/back-end/getVille.php")
      .then(res => setVilles(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    axios.post("http://localhost/App/back-end/UpdateProfleAdmin.php", formData)
      .then(res => {
        setMessage(res.data.message);
        setSuccess(res.data.success);
        localStorage.setItem("user", JSON.stringify(formData));
      })
      .catch(err => console.error(err));
    setDisable(true);
  };

  const villesFiltered = villes.filter(v => Number(v.region) === Number(formData.region));

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileCard}>
        <h2>Bonjour {user.nom}, {user.prenom}</h2>

        {message && (
          <div className={success ? styles.alertSuccess : styles.alertDanger}>
            {message}
          </div>
        )}

        <form onSubmit={handleUpdate} className={`${styles.form} ${!disable ? styles.editMode : ''}`}>
          {/* CIN */}
          <div className={styles.formGroup}>
            <label>CIN</label>
            <input type="text" name="cin" className={styles.formControl} value={formData.cin} disabled />
          </div>

          {/* Nom */}
          <div className={styles.formGroup}>
            <label>Nom</label>
            <input type="text" name="nom" className={styles.formControl} value={formData.nom} disabled={disable} onChange={handleChange} />
          </div>

          {/* Prénom */}
          <div className={styles.formGroup}>
            <label>Prénom</label>
            <input type="text" name="prenom" className={styles.formControl} value={formData.prenom} disabled={disable} onChange={handleChange} />
          </div>

          {/* Date Naissance */}
          <div className={styles.formGroup}>
            <label>Date Naissance</label>
            <input type="date" name="dateNaissance" className={styles.formControl} value={formData.dateNaissance} disabled={disable} onChange={handleChange} />
          </div>

          {/* Region */}
          <div className={styles.formGroup}>
            <label>Region</label>
            {disable ? (
              <input type="text" className={styles.formControl} value={regions.find(r => Number(r.id) === Number(formData.region))?.region || ''} disabled />
            ) : (
              <select name="region" className={styles.formControl} value={formData.region || ''} onChange={handleChange}>
                <option value="">Choisir votre région</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.region}</option>)}
              </select>
            )}
          </div>

          {/* Ville */}
          <div className={styles.formGroup}>
            <label>Ville</label>
            {disable ? (
              <input type="text" className={styles.formControl} value={villes.find(v => Number(v.id) === Number(formData.ville))?.ville || ''} disabled />
            ) : (
              <select name="ville" className={styles.formControl} value={formData.ville || ''} onChange={handleChange}>
                <option value="">Choisir votre ville</option>
                {villesFiltered.map(v => <option key={v.id} value={v.id}>{v.ville}</option>)}
              </select>
            )}
          </div>

          {/* Telephone */}
          <div className={styles.formGroup}>
            <label>Telephone</label>
            <input type="text" name="telephone" className={styles.formControl} value={formData.telephone} disabled={disable} onChange={handleChange}/>
          </div>

          {/* Email */}
          <div className={styles.formGroup}>
            <label>Email</label>
            <input type="email" name="email" className={styles.formControl} value={formData.email} disabled={disable} onChange={handleChange}/>
          </div>

          {/* Role */}
          <div className={styles.formGroup}>
            <label>Role</label>
            <input type="text" className={styles.formControl} value={user.role} disabled/>
          </div>

          {/* Buttons */}
          <div className={styles.buttonGroup}>
            <button 
              type="button" 
              className={`${styles.btn} ${disable ? styles.btnPrimary : styles.btnDanger}`} 
              onClick={() => setDisable(!disable)}
            >
              {disable ? "Activer la modification" : "Desactiver la modification"}
            </button>

            {!disable && 
              <button className={`${styles.btn} ${styles.btnSuccess}`} type="submit">
                Modifier
              </button>
            }
          </div>

        </form>
      </div>
    </div>
  );
}

export default ProfileUser;