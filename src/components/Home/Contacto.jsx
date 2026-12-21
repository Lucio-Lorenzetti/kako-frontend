import "../../styles/User/Home.css";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import Fondo from "../../assets/web/contacto.webp";
import FondoMovil from "../../assets/web/contacto-movil.webp";
import FondoSeccion from "./FondoSeccion";

const WHATSAPP_URL =
  "https://wa.me/5492915024986?text=Hola%20buenos%20días,%20quisiera%20información%20sobre%20las%20reservas%20de%20cancha.";
const INSTAGRAM_URL =
  "https://www.instagram.com/kakopadel?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw%3D%3D";

const Contacto = () => {
  return (
    <section id="contacto" className="hm-screen" aria-labelledby="hm-contacto-titulo">
      <FondoSeccion src={Fondo} srcMovil={FondoMovil} />
      <div className="hm-section__inner hm-contacto__grid">
        <div className="hm-contacto__panel">
          <p className="hm-eyebrow">Visitanos</p>
          <h2 id="hm-contacto-titulo">Contacto</h2>
          <dl className="hm-info">
            <dt>Dirección</dt>
            <dd>Tarapacá 1845, Bahía Blanca, Buenos Aires</dd>
            <dt>Horario</dt>
            <dd>Todos los días, de 13:00 a 23:30</dd>
            <dt>Pagos</dt>
            <dd>El saldo del turno se abona en efectivo o por transferencia, al terminar.</dd>
          </dl>
          <div className="hm-contacto__cta">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn--wa">
              <FaWhatsapp aria-hidden="true" />
              Chatear por WhatsApp
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn--ghost">
              <FaInstagram aria-hidden="true" />
              Seguinos en Instagram
            </a>
          </div>
        </div>

        <div className="hm-map">
          <iframe
            title="Mapa: Tarapacá 1845, Bahía Blanca"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3111.4544563289865!2d-62.26508992425417!3d-38.7532793883151!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95eda2d2d224d4cd%3A0x8bdb757675eecad8!2sTarapaca%201845%2C%20B8000%20Bah%C3%ADa%20Blanca%2C%20Provincia%20de%20Buenos%20Aires!5e0!3m2!1ses!2sar!4v1758306581284!5m2!1ses!2sar"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </section>
  );
};

export default Contacto;
