import Pagina from "./Pagina";
import Logo from "../assets/Logo-Color.png";
import Fondo from "../assets/web/hero.webp";
import FondoMovil from "../assets/web/hero-movil.webp";

// Resultado del pago. Va sin menú a propósito: que nadie se vaya antes de
// mandar la reserva por WhatsApp.
export default function PaginaPago({ titulo, texto, children }) {
  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil} header={false}>
      <div className="pg-panel--centrado">
        <img src={Logo} alt="Kako Padel" className="pg-logo" />
        <h1>{titulo}</h1>
        <p className="pg-texto">{texto}</p>
        {children}
      </div>
    </Pagina>
  );
}
