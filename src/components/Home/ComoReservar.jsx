import "../../styles/User/Home.css";
import Fondo from "../../assets/web/pasos.webp";
import FondoMovil from "../../assets/web/pasos-movil.webp";
import FondoSeccion from "./FondoSeccion";
import { aparecer } from "../../utils/aparecer";

const pasos = [
  {
    titulo: "Elegí el día y el horario",
    descripcion: "Tocá un horario libre en la sección Turnos.",
  },
  {
    titulo: "Iniciá sesión o registrate",
    descripcion: "Si todavía no tenés cuenta, registrate. Es rápido y solo hace falta una vez.",
  },
  {
    titulo: "Cargá tu WhatsApp",
    descripcion: "Ingresá tu número de 10 dígitos para que podamos ubicarte.",
  },
  {
    titulo: "Pagá la seña",
    descripcion: "Pagala con Mercado Pago. Es una seña por turno; el resto se abona en el club.",
  },
  {
    titulo: "Enviá la reserva por WhatsApp",
    descripcion: "Al terminar el pago, mandanos la reserva por WhatsApp para confirmar tu turno.",
  },
];

const ComoReservar = () => {
  return (
    <section id="como-reservar" className="hm-screen" aria-labelledby="hm-pasos-titulo">
      <FondoSeccion src={Fondo} srcMovil={FondoMovil} />
      <div className="hm-section__inner">
        <div className="hm-glass hm-titulo">
          <div>
            <p className="hm-eyebrow">Paso a paso</p>
            <h2 id="hm-pasos-titulo">Cómo reservar</h2>
          </div>
          <p className="hm-section__lead">Cinco pasos, de principio a fin.</p>
        </div>
        <ol className="hm-pasos">
          {pasos.map((p, i) => (
            <li key={p.titulo} ref={aparecer} className="hm-glass hm-paso" style={{ "--i": i }}>
              <span className="hm-paso__num" aria-hidden="true">{i + 1}</span>
              <h3>{p.titulo}</h3>
              <p>{p.descripcion}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ComoReservar;
