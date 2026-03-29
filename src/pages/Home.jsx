import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Home.module.css";
import { getProfile } from "../utils/api";

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    { id: 1, image: "/images/slide1.jpg", title: "Образование для всех", desc: "Повышайте квалификацию онлайн" },
    { id: 2, image: "/images/slide2.jpg", title: "Лучшие курсы", desc: "Выбирайте из 3 направлений" },
    { id: 3, image: "/images/slide3.jpg", title: "Удобная оплата", desc: "Наличными или переводом" },
    { id: 4, image: "/images/slide4.jpg", title: "Документ об образовании", desc: "Получите удостоверение" },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getProfile();
        setUser(response);
        console.log("User data:", response);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth");
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.logo}>Корочки.есть</h1>
          <div className={styles.userInfo}>
            <span>Привет, {user?.full_name || user?.login}!</span>
            <button onClick={logout} className={styles.logoutBtn}>Выйти</button>
          </div>
        </div>
      </header>

      <nav className={styles.nav}>
        <Link to="/" className={styles.navLink}>Главная</Link>
        <Link to="/applications" className={styles.navLink}>Мои заявки</Link>
        <Link to="/create-application" className={styles.navLink}>Новая заявка</Link>
        <Link to="/profile" className={styles.navLink}>Профиль</Link>
        {user?.role === "admin" && (
          <Link to="/admin" className={styles.navLink}>Админ-панель</Link>
        )}
      </nav>

      <main className={styles.main}>
        <div className={styles.slider}>
          <button className={styles.sliderBtn} onClick={prevSlide}>❮</button>
          <div className={styles.slide}>
            <div className={styles.slideImage}>
              <img src={slides[currentSlide].image} alt={slides[currentSlide].title} />
            </div>
            <div className={styles.slideContent}>
              <h2>{slides[currentSlide].title}</h2>
              <p>{slides[currentSlide].desc}</p>
            </div>
          </div>
          <button className={styles.sliderBtn} onClick={nextSlide}>❯</button>
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <h3>Онлайн курсы</h3>
            <p>Учитесь в удобное время из любой точки мира</p>
          </div>
          <div className={styles.feature}>
            <h3>Преподаватели-практики</h3>
            <p>Обучение у экспертов своего дела</p>
          </div>
          <div className={styles.feature}>
            <h3>Удостоверение</h3>
            <p>Получите официальный документ о повышении квалификации</p>
          </div>
        </div>
      </main>
    </div>
  );
}