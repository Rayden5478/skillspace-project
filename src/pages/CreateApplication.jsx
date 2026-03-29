import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "./CreateApplication.module.css";
import { getCourses, createApplication } from "../utils/api";

export default function CreateApplication() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    course_id: "",
    course_name: "",
    start_date: "",
    payment_method: "cash",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await getCourses();
      setCourses(response.courses);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCourseChange = (e) => {
    const courseId = parseInt(e.target.value);
    const selectedCourse = courses.find(c => c.id === courseId);
    setFormData({
      ...formData,
      course_id: courseId,
      course_name: selectedCourse?.name || "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await createApplication(
        formData.course_id,
        formData.course_name,
        formData.start_date,
        formData.payment_method
      );
      navigate("/applications");
    } catch (err) {
      setError(err.message || "Ошибка при создании заявки");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>Корочки.есть</Link>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Главная</Link>
          <Link to="/applications" className={styles.navLink}>Мои заявки</Link>
          <Link to="/create-application" className={styles.navLinkActive}>Новая заявка</Link>
          <Link to="/profile" className={styles.navLink}>Профиль</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <h1 className={styles.title}>Новая заявка на обучение</h1>
          
          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>Курс</label>
              <select
                value={formData.course_id}
                onChange={handleCourseChange}
                required
              >
                <option value="">Выберите курс</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Желаемая дата начала обучения</label>
              <input
                type="text"
                placeholder="ДД.ММ.ГГГГ"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
              <small>Формат: 01.01.2024</small>
            </div>

            <div className={styles.formGroup}>
              <label>Способ оплаты</label>
              <div className={styles.radioGroup}>
                <label>
                  <input
                    type="radio"
                    value="cash"
                    checked={formData.payment_method === "cash"}
                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                  />
                  Наличными
                </label>
                <label>
                  <input
                    type="radio"
                    value="transfer"
                    checked={formData.payment_method === "transfer"}
                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                  />
                  Переводом по номеру телефона
                </label>
              </div>
            </div>

            <button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? "Отправка..." : "Отправить заявку"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}