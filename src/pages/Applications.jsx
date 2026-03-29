import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Applications.module.css";
import { getUserApplications, addReview } from "../utils/api";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState({ open: false, appId: null, review: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await getUserApplications();
      setApplications(response.applications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewModal.review.trim()) {
      setMessage("Пожалуйста, введите отзыв");
      return;
    }

    try {
      await addReview(reviewModal.appId, reviewModal.review);
      setMessage("Спасибо за ваш отзыв!");
      setTimeout(() => setMessage(""), 3000);
      setReviewModal({ open: false, appId: null, review: "" });
      fetchApplications();
    } catch (err) {
      setMessage(err.message || "Ошибка при отправке отзыва");
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      new: "Новая",
      in_progress: "Идет обучение",
      completed: "Обучение завершено",
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const classMap = {
      new: styles.statusNew,
      in_progress: styles.statusProgress,
      completed: styles.statusCompleted,
    };
    return classMap[status] || "";
  };

  const getPaymentText = (method) => {
    return method === "cash" ? "Наличными" : "Переводом по номеру телефона";
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>Корочки.есть</Link>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Главная</Link>
          <Link to="/applications" className={styles.navLinkActive}>Мои заявки</Link>
          <Link to="/create-application" className={styles.navLink}>Новая заявка</Link>
          <Link to="/profile" className={styles.navLink}>Профиль</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <h1 className={styles.title}>Мои заявки</h1>

        {message && <div className={styles.message}>{message}</div>}

        {applications.length === 0 ? (
          <div className={styles.empty}>
            <p>У вас пока нет заявок</p>
            <Link to="/create-application" className={styles.createBtn}>
              Создать заявку
            </Link>
          </div>
        ) : (
          <div className={styles.applicationsList}>
            {applications.map((app) => (
              <div key={app.id} className={styles.applicationCard}>
                <div className={styles.cardHeader}>
                  <h3>{app.course_name}</h3>
                  <span className={`${styles.status} ${getStatusClass(app.status)}`}>
                    {getStatusText(app.status)}
                  </span>
                </div>
                <div className={styles.cardBody}>
                  <p><strong>Дата начала:</strong> {new Date(app.start_date).toLocaleDateString("ru-RU")}</p>
                  <p><strong>Способ оплаты:</strong> {getPaymentText(app.payment_method)}</p>
                  <p><strong>Дата подачи:</strong> {new Date(app.created_at).toLocaleDateString("ru-RU")}</p>
                  {app.review && (
                    <div className={styles.review}>
                      <strong>Ваш отзыв:</strong>
                      <p>{app.review}</p>
                    </div>
                  )}
                  {app.status === "completed" && app.review_status === "not_reviewed" && (
                    <button
                      onClick={() => setReviewModal({ open: true, appId: app.id, review: "" })}
                      className={styles.reviewBtn}
                    >
                      Оставить отзыв
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {reviewModal.open && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Оставить отзыв</h3>
            <textarea
              value={reviewModal.review}
              onChange={(e) => setReviewModal({ ...reviewModal, review: e.target.value })}
              placeholder="Поделитесь впечатлениями о курсе..."
              rows={5}
            />
            <div className={styles.modalButtons}>
              <button onClick={handleReviewSubmit}>Отправить</button>
              <button onClick={() => setReviewModal({ open: false, appId: null, review: "" })}>
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}