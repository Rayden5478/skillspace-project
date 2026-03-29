import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Profile.module.css";
import { getProfile, updateProfile } from "../utils/api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ full_name: "", phone: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getProfile();
      console.log("Profile response:", response);
      
      const userData = response.user || response.profile || response;
      
      if (userData && userData.id) {
        setProfile(userData);
        setFormData({
          full_name: userData.full_name || "",
          phone: userData.phone || "",
          email: userData.email || "",
        });
      } else {
        setError("Не удалось загрузить данные профиля");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Ошибка при загрузке профиля");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await updateProfile(formData);
      const updatedData = response.profile || response.user || response;
      setProfile(updatedData);
      setEditing(false);
      setMessage("Профиль обновлен");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setError(err.message || "Ошибка при обновлении");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  if (error && !profile) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
        <Link to="/" className={styles.backLink}>Вернуться на главную</Link>
      </div>
    );
  }

  if (!profile) {
    return <div className={styles.loading}>Нет данных</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>Корочки.есть</Link>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Главная</Link>
          <Link to="/applications" className={styles.navLink}>Мои заявки</Link>
          <Link to="/create-application" className={styles.navLink}>Новая заявка</Link>
          <Link to="/profile" className={styles.navLinkActive}>Профиль</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <h1 className={styles.title}>Мой профиль</h1>
          
          {message && <div className={styles.message}>{message}</div>}
          {error && <div className={styles.error}>{error}</div>}

          {!editing ? (
            <div className={styles.profileInfo}>
              <div className={styles.infoRow}>
                <label>Логин:</label>
                <p>{profile.login || "—"}</p>
              </div>
              <div className={styles.infoRow}>
                <label>ФИО:</label>
                <p>{profile.full_name || "—"}</p>
              </div>
              <div className={styles.infoRow}>
                <label>Телефон:</label>
                <p>{profile.phone || "—"}</p>
              </div>
              <div className={styles.infoRow}>
                <label>Email:</label>
                <p>{profile.email || "—"}</p>
              </div>
              <div className={styles.infoRow}>
                <label>Дата регистрации:</label>
                <p>{profile.created_at ? new Date(profile.created_at).toLocaleDateString("ru-RU") : "—"}</p>
              </div>
              <button onClick={() => setEditing(true)} className={styles.editBtn}>
                Редактировать профиль
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label>ФИО</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Телефон</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="8(999)123-45-67"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formButtons}>
                <button type="submit" disabled={loading} className={styles.saveBtn}>
                  {loading ? "Сохранение..." : "Сохранить"}
                </button>
                <button type="button" onClick={() => setEditing(false)} className={styles.cancelBtn}>
                  Отмена
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}