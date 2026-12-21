import Fondo from "../../assets/web/hero.webp";
import FondoMovil from "../../assets/web/hero-movil.webp";
import FondoSeccion from "./FondoSeccion";
import LogoAnimado from "./LogoAnimado";
import "../../styles/User/Home.css";

const Index = () => {
  return (
    <section id="inicio" className="hm-screen hm-hero" aria-labelledby="hm-hero-titulo">
      <FondoSeccion src={Fondo} srcMovil={FondoMovil} className="hm-hero__img" lazy={false} />
      <div className="hm-hero__inner">
        <LogoAnimado />
        <div className="hm-glass hm-hero__panel">
          <h1 id="hm-hero-titulo">Reservá tu turno de pádel en Bahía Blanca</h1>
          <p className="hm-hero__lead">
            Cancha techada en Tarapacá 1845. Elegí un horario libre y pagá la seña online.
          </p>
          <div className="hm-hero__actions">
            <a href="#turnos" className="hm-btn hm-btn--primary">Ver turnos libres</a>
            <a href="#como-reservar" className="hm-btn hm-btn--ghost">Cómo reservar</a>
          </div>
          <ul className="hm-hero__facts">
            <li>Cancha techada</li>
            <li>Abierto de 13:00 a 23:30, todos los días</li>
            <li>Saldo en efectivo o transferencia</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Index;
