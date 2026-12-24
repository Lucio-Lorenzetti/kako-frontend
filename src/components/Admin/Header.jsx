import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiHome, FiClipboard, FiCalendar, FiUsers, FiMoreHorizontal,
  FiBarChart2, FiHelpCircle, FiUser, FiLogOut,
} from "react-icons/fi";
import Logo from "../../assets/web/logo-blanco.webp";
import { useAuth } from "../../context/AuthContext";

const links = [
  { a: "/admin/dashboard", texto: "Inicio", Icono: FiHome, abajo: true },
  { a: "/admin/reservas", texto: "Reservas", Icono: FiClipboard, abajo: true },
  { a: "/admin/usuarios", texto: "Usuarios", Icono: FiUsers, abajo: true },
  { a: "/admin/turnos", texto: "Turnos", Icono: FiCalendar, abajo: true },
  { a: "/admin/estadisticas", texto: "Estadísticas", Icono: FiBarChart2, soloDeveloper: true },
  { a: "/admin/ayuda", texto: "Ayuda", Icono: FiHelpCircle },
  { a: "/admin/perfil", texto: "Mi perfil", Icono: FiUser },
];

// Mismo header que la home, con los links del panel.
// En el celular: barra abajo con 4 secciones y "Más" para el resto.
export default function Header() {
  const [masAbierto, setMasAbierto] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const isDeveloper = user?.role === "developer";
  const visibles = links.filter((l) => !l.soloDeveloper || isDeveloper);
  const enMas = visibles.filter((l) => !l.abajo);

  useEffect(() => setMasAbierto(false), [pathname]);

  useEffect(() => {
    if (!masAbierto) return;
    const cerrar = (e) => e.key === "Escape" && setMasAbierto(false);
    document.addEventListener("keydown", cerrar);
    return () => document.removeEventListener("keydown", cerrar);
  }, [masAbierto]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  return (
    <>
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

        <nav className="hm-nav hm-nav--panel" aria-label="Panel">
          {visibles.map((l) => (
            <NavLink key={l.a} to={l.a}>
              {l.texto}
            </NavLink>
          ))}
          <button type="button" className="hm-nav__admin" onClick={handleLogout}>
            Salir
          </button>
        </nav>
      </header>

      {masAbierto && <div className="hm-tabbar__fondo" onClick={() => setMasAbierto(false)} />}

      <div id="hm-mas" className={`hm-mas hm-glass ${masAbierto ? "is-open" : ""}`} inert={!masAbierto}>
        {enMas.map((l) => {
          const { a, texto, Icono } = l;
          return (
            <NavLink key={a} to={a}>
              <Icono aria-hidden="true" /> {texto}
            </NavLink>
          );
        })}
        <button type="button" onClick={handleLogout}>
          <FiLogOut aria-hidden="true" /> Salir
        </button>
      </div>

      <nav className="hm-tabbar" aria-label="Panel">
        {visibles.filter((l) => l.abajo).map((l) => {
          const { a, texto, Icono } = l;
          return (
            <NavLink key={a} to={a} aria-label={texto}>
              <Icono aria-hidden="true" />
            </NavLink>
          );
        })}
        <button
          type="button"
          aria-expanded={masAbierto}
          aria-controls="hm-mas"
          aria-current={enMas.some((l) => l.a === pathname) ? "true" : undefined}
          aria-label="Más opciones"
          onClick={() => setMasAbierto((v) => !v)}
        >
          <FiMoreHorizontal aria-hidden="true" />
        </button>
      </nav>
    </>
  );
}
