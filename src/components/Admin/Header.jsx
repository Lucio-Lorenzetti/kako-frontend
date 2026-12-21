import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "../../assets/web/logo-blanco.webp";
import { useAuth } from "../../context/AuthContext";

const links = [
  { a: "/admin/dashboard", texto: "Inicio" },
  { a: "/admin/reservas", texto: "Reservas" },
  { a: "/admin/usuarios", texto: "Usuarios" },
  { a: "/admin/turnos", texto: "Turnos" },
  { a: "/admin/estadisticas", texto: "Estadísticas", soloDeveloper: true },
  { a: "/admin/ayuda", texto: "Ayuda" },
  { a: "/admin/perfil", texto: "Mi perfil" },
];

// Mismo header que la home, con los links del panel
export default function Header() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isDeveloper = user?.role === "developer";

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  return (
    <header className="hm-header">
      <button
        type="button"
        className="hm-header__logo"
        onClick={() => navigate("/")}
        aria-label="Ir al sitio público"
      >
        <img src={Logo} alt="" />
        {isDeveloper && <span className="hm-header__rol">Developer</span>}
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

      <nav id="hm-nav" className={`hm-nav ${menuAbierto ? "is-open" : ""}`} aria-label="Panel">
        {links
          .filter((l) => !l.soloDeveloper || isDeveloper)
          .map((l) => (
            <NavLink key={l.a} to={l.a} onClick={() => setMenuAbierto(false)}>
              {l.texto}
            </NavLink>
          ))}
        <button type="button" className="hm-nav__admin" onClick={handleLogout}>
          Salir
        </button>
      </nav>
    </header>
  );
}
