import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Admin.module.css";
import { getAllApplications, updateApplicationStatus, getAdminStats } from "../utils/api";

export default function Admin() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [filter, currentPage]);

  const fetchStats = async () => {
    try {
      const response = await getAdminStats();
      setStats(response.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await getAllApplications(filter, currentPage);
      setApplications(response.applications);
      setTotalPages(Math.ceil(response.total / response.limit));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await updateApplicationStatus(appId, newStatus);
      setMessage("Статус обновлен");
      setTimeout(() => setMessage(""), 3000);
      fetchApplications();
      fetchStats();
    } catch (err) {
      setMessage("Ошибка при обновлении статуса");
    }
  };

  const getStatusText = (status) => {
    const map = { new: "Новая", in_progress: "Идет обучение", completed: "Обучение завершено" };
    return map[status] || status;
  };

  const getStatusClass = (status) => {
    const map = { new: styles.statusNew, in_progress: styles.statusProgress, completed: styles.statusCompleted };
    return map[status] || "";
  };

  if (loading && applications.length === 0) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>Корочки.есть</Link>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Главная</Link>
          <Link to="/applications" className={styles.navLink}>Мои заявки</Link>
          <Link to="/create-application" className={styles.navLink}>Новая заявка</Link>
          <Link to="/admin" className={styles.navLinkActive}>Админ-панель</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <h1 className={styles.title}>Панель администратора</h1>

        {message && <div className={styles.message}>{message}</div>}

        {stats && (
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <h3>Всего заявок</h3>
              <p>{stats.total_applications}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Новые</h3>
              <p>{stats.new_applications}</p>
            </div>
            <div className={styles.statCard}>
              <h3>В процессе</h3>
              <p>{stats.in_progress_applications}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Завершено</h3>
              <p>{stats.completed_applications}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Уникальных пользователей</h3>
              <p>{stats.unique_users}</p>
            </div>
          </div>
        )}

        <div className={styles.filterBar}>
          <button
            className={filter === "all" ? styles.activeFilter : ""}
            onClick={() => setFilter("all")}
          >
            Все
          </button>
          <button
            className={filter === "new" ? styles.activeFilter : ""}
            onClick={() => setFilter("new")}
          >
            Новые
          </button>
          <button
            className={filter === "in_progress" ? styles.activeFilter : ""}
            onClick={() => setFilter("in_progress")}
          >
            В процессе
          </button>
          <button
            className={filter === "completed" ? styles.activeFilter : ""}
            onClick={() => setFilter("completed")}
          >
            Завершено
          </button>
        </div>

        <div className={styles.applicationsTable}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Пользователь</th>
                <th>Курс</th>
                <th>Дата начала</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>
                    <strong>{app.full_name}</strong>
                    <br />
                    <small>{app.email}</small>
                    <br />
                    <small>{app.phone}</small>
                  </td>
                  <td>{app.course_name}</td>
                  <td>{new Date(app.start_date).toLocaleDateString("ru-RU")}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${getStatusClass(app.status)}`}>
                      {getStatusText(app.status)}
                    </span>
                  </td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      className={styles.statusSelect}
                    >
                      <option value="new">Новая</option>
                      <option value="in_progress">Идет обучение</option>
                      <option value="completed">Обучение завершено</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ←
            </button>
            <span>Страница {currentPage} из {totalPages}</span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}