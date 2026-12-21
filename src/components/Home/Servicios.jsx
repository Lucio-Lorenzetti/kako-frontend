import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import "../../styles/User/Home.css";
import Fondo from "../../assets/web/servicios.webp";
import FondoMovil from "../../assets/web/servicios-movil.webp";
import FondoSeccion from "./FondoSeccion";
import { aparecer } from "../../utils/aparecer";
import Interior from "../../assets/web/cancha-interior.webp";
import Vestuario from "../../assets/web/vestuario.webp";
import Cantina from "../../assets/web/cantina.webp";

// La cancha exterior (Blindex) no se opera: queda fuera hasta confirmar su nombre.
// Los datos de cada tarjeta salen de lo que se ve en las fotos o de la grilla de turnos.
const servicios = [
  {
    nombre: "Cancha interior",
    descripcion: "Nuestra cancha techada: jugás sin depender del clima.",
    puntos: ["Techada", "Turnos de 90 minutos", "Reserva online"],
    imagen: Interior,
    alt: "Cancha de pádel techada de Kako Padel en Bahía Blanca, con la red y el logo del club",
  },
  {
    nombre: "Vestuario",
    descripcion: "Un lugar para cambiarte antes y después de jugar.",
    puntos: ["Antes y después del partido"],
    imagen: Vestuario,
    alt: "Vestuario de Kako Padel",
  },
  {
    nombre: "Cantina",
    descripcion: "El tercer tiempo también se juega. Compartí una mesa con tus compañeros.",
    puntos: ["Mesa de pool", "Ping pong", "Tercer tiempo"],
    imagen: Cantina,
    alt: "Cantina de Kako Padel con mesa de pool, ping pong y televisor",
  },
];

const ROTACION_MS = 90000; // un minuto y medio
const BLOQUEO_MS = 800; // lo que dura el cambio: mientras tanto se ignora el mouse
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esMosaico = () => window.matchMedia("(min-width: 861px)").matches;

const Servicios = () => {
  // orden[0] es la tarjeta grande; orden[1] y orden[2], las de la derecha
  const [orden, setOrden] = useState([0, 1, 2]);
  const encima = useRef(false);
  const ultima = useRef(null);
  const bloqueo = useRef(0);

  const cambiar = (nuevo) => {
    bloqueo.current = Date.now() + BLOQUEO_MS;
    const aplicar = () => flushSync(() => setOrden(nuevo));
    if (document.startViewTransition && !sinMovimiento()) document.startViewTransition(aplicar);
    else aplicar();
  };

  // Cada tanto pasa a ser grande la siguiente, salvo con el mouse encima
  useEffect(() => {
    if (sinMovimiento()) return;
    const id = setInterval(() => {
      if (encima.current || document.hidden || !esMosaico()) return;
      cambiar((o) => [o[1], o[2], o[0]]);
    }, ROTACION_MS);
    return () => clearInterval(id);
  }, []);

  // La tarjeta sobre la que pasa el mouse se agranda. La grande baja al lugar
  // de la que se agrandó, justo debajo del mouse: se la ignora hasta que el
  // mouse pase a otra tarjeta, para que no vuelvan a intercambiarse solas.
  const alMover = (e) => {
    if (e.pointerType !== "mouse" || !esMosaico() || Date.now() < bloqueo.current) return;
    const card = e.target.closest("[data-servicio]");
    const i = card ? Number(card.dataset.servicio) : null;
    if (i === ultima.current) return;
    ultima.current = i;
    if (i === null || i === orden[0]) return;
    const nuevo = [...orden];
    const slot = nuevo.indexOf(i);
    [nuevo[0], nuevo[slot]] = [nuevo[slot], nuevo[0]];
    ultima.current = orden[0];
    cambiar(nuevo);
  };

  return (
    <section id="servicios" className="hm-screen hm-servicios" aria-labelledby="hm-servicios-titulo">
      <FondoSeccion src={Fondo} srcMovil={FondoMovil} />
      <div className="hm-section__inner">
        <div className="hm-glass hm-titulo">
          <div>
            <p className="hm-eyebrow">El club</p>
            <h2 id="hm-servicios-titulo">Nuestros servicios</h2>
          </div>
          <p className="hm-section__lead">
            Todo lo que necesitás para jugar al pádel en Bahía Blanca y quedarte un rato más.
          </p>
        </div>
        <div
          className="hm-cards"
          onPointerMove={alMover}
          onPointerEnter={() => (encima.current = true)}
          onPointerLeave={() => {
            encima.current = false;
            // Durante el cambio el navegador puede avisar una salida falsa
            if (Date.now() >= bloqueo.current) ultima.current = null;
          }}
        >
          {servicios.map((s, i) => (
            <article
              key={s.nombre}
              ref={aparecer}
              data-servicio={i}
              className={`hm-card hm-card--slot${orden.indexOf(i)}`}
              style={{ viewTransitionName: `hm-servicio-${i}`, "--i": i }}
            >
              <img src={s.imagen} alt={s.alt} loading="lazy" decoding="async" className="hm-card__img" />
              <div className="hm-glass hm-card__info">
                <h3>{s.nombre}</h3>
                <p>{s.descripcion}</p>
                <ul>
                  {s.puntos.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Servicios;
