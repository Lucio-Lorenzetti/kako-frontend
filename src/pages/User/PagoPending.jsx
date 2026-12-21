import { Link } from "react-router-dom";
import PaginaPago from "../../components/PaginaPago";

export default function PagoPending() {
  return (
    <PaginaPago
      titulo="Pago en proceso"
      texto="Tu pago está en proceso. Te avisamos por WhatsApp cuando se acredite."
    >
      <Link to="/" className="hm-btn hm-btn--primary hm-btn--ancho">Volver al inicio</Link>
    </PaginaPago>
  );
}
