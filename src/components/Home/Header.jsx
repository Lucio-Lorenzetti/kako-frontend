import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/web/logo-blanco.webp";
import { useAuth } from "../../context/AuthContext";
import "../../styles/User/Home.css";

const links = [
  { id: "inicio", label: "Inicio" },
  { id: "turnos", label: "Turnos" },
  { id: "servicios", label: "Servicios" },
  { id: "como-reservar", label: "Cómo reservar" },
  { id: "contacto", label: "Contacto" },
];

const Header = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const irA = (e, id) => {
    e.preventDefault();
    setMenuAbierto(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate(`/#${id}`);
    }
  };

  return (
    <header className="hm-header">
      <button
        type="button"
        className="hm-header__logo"
        onClick={(e) => irA(e, "inicio")}
        aria-label="Ir al inicio"
      >
        <img src={Logo} alt="" />
      </button>

      <button
        type="button"
        className="hm-menu-btn"
        aria-expanded={menuAbierto}
        aria-controls="hm-nav"
        aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setMenuAbierto((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id="hm-nav" className={`hm-nav ${menuAbierto ? "is-open" : ""}`} aria-label="Principal">
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={(e) => irA(e, l.id)}>
            {l.label}
          </a>
        ))}
        {isAuthenticated && (
          <button
            type="button"
            className="hm-nav__link"
            onClick={() => {
              setMenuAbierto(false);
              navigate("/perfil");
            }}
          >
            Mi cuenta
          </button>
        )}
        <button
          type="button"
          className="hm-nav__admin"
          onClick={() => {
            setMenuAbierto(false);
            navigate("/admin/login");
          }}
        >
          Administrador
        </button>
      </nav>
    </header>
  );
};

export default Header;
