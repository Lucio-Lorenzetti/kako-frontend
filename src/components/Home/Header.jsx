import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHome, FiCalendar, FiHelpCircle, FiMapPin } from "react-icons/fi";
import { LuCupSoda } from "react-icons/lu";
import Logo from "../../assets/web/logo-blanco.webp";
import { useAuth } from "../../context/AuthContext";
import "../../styles/User/Home.css";

const links = [
  { id: "inicio", label: "Inicio", Icono: FiHome },
  { id: "turnos", label: "Turnos", Icono: FiCalendar },
  { id: "servicios", label: "Servicios", Icono: LuCupSoda },
  { id: "como-reservar", label: "Cómo reservar", Icono: FiHelpCircle },
  { id: "contacto", label: "Contacto", Icono: FiMapPin },
];

const Header = () => {
  const [actual, setActual] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Marca en la barra de abajo la sección que está en pantalla
  useEffect(() => {
    const secciones = links.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!secciones.length) return;
    const obs = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setActual(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    secciones.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const irA = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate(`/#${id}`);
    }
  };

  return (
    <>
      <header className="hm-header">
        <button
          type="button"
          className="hm-header__logo"
          onClick={(e) => irA(e, "inicio")}
          aria-label="Ir al inicio"
        >
          <img src={Logo} alt="" />
        </button>

        <nav className="hm-nav" aria-label="Principal">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={(e) => irA(e, l.id)}>
              {l.label}
            </a>
          ))}
          {isAuthenticated && (
            <button type="button" className="hm-nav__link" onClick={() => navigate("/perfil")}>
              Mi cuenta
            </button>
          )}
          <button type="button" className="hm-nav__admin" onClick={() => navigate("/admin/login")}>
            Administrador
          </button>
        </nav>
      </header>

      {/* En el celular, las secciones van abajo como en una app */}
      <nav className="hm-tabbar" aria-label="Secciones">
        {links.map((l) => {
          const { id, label, Icono } = l;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => irA(e, id)}
              aria-label={label}
              aria-current={actual === id ? "true" : undefined}
            >
              <Icono aria-hidden="true" />
            </a>
          );
        })}
      </nav>
    </>
  );
};

export default Header;
