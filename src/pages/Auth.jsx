import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Auth.module.css";
import { register, login } from "../utils/api";

export default function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [data, setData] = useState({
    login: "",
    password: "",
    full_name: "",
    phone: "",
    email: "",
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isLogin = mode === "login";

  const handleInput = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    setErrorMsg("");
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      let result;

      if (isLogin) {
        result = await login(data.login, data.password);
      } else {
        result = await register(
          data.login,
          data.password,
          data.full_name,
          data.phone,
          data.email
        );
      }

      if (result?.token) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
        navigate("/");
      }
    } catch (e) {
      setErrorMsg(e.message || "Ошибка");
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setErrorMsg("");
    setData({
      login: "",
      password: "",
      full_name: "",
      phone: "",
      email: "",
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>SkillSpace Platfor</h1>
        <p style={{textAlign: "center", fontSize: "12px", color: "#999"}}>
  Образовательная платформа
</p>
        <p className={styles.subtitle}>
          {isLogin ? "Вход в аккаунт" : "Создание аккаунта"}
        </p>

        {errorMsg && <div className={styles.error}>{errorMsg}</div>}

        <form onSubmit={submitForm} className={styles.form}>
          {!isLogin && (
            <>
              <div className={styles.formGroup}>
                <label>Полное имя</label>
                <input
                  type="text"
                  name="full_name"
                  value={data.full_name}
                  onChange={handleInput}
                  placeholder="Введите ФИО"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Телефон</label>
                <input
                  type="tel"
                  name="phone"
                  value={data.phone}
                  onChange={handleInput}
                  placeholder="+7 999 123 45 67"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={data.email}
                  onChange={handleInput}
                  placeholder="example@mail.com"
                  required
                />
              </div>
            </>
          )}

          <div className={styles.formGroup}>
            <label>Username</label>
            <input
              type="text"
              name="login"
              value={data.login}
              onChange={handleInput}
              placeholder="Введите логин"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={data.password}
              onChange={handleInput}
              placeholder="Введите пароль"
              required
            />
          </div>

          <button type="submit" disabled={isLoading} className={styles.button}>
            {isLoading
              ? "Загрузка..."
              : isLogin
              ? "Продолжить"
              : "Создать аккаунт"}
          </button>
        </form>

        <button onClick={switchMode} className={styles.switchButton}>
          {isLogin
            ? "Нет аккаунта? Зарегистрироваться"
            : "Уже есть аккаунт? Войти"}
        </button>
      </div>
    </div>
  );
}