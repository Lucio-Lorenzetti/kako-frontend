import { Link } from "react-router-dom";
import Pagina from "../components/Pagina";
import Fondo from "../assets/web/pasos.webp";
import FondoMovil from "../assets/web/pasos-movil.webp";

export default function NotFound() {
  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil}>
      <h1>No encontramos esta página</h1>
      <Link to="/" className="hm-btn hm-btn--primary hm-btn--ancho">Volver al inicio</Link>
    </Pagina>
  );
}
