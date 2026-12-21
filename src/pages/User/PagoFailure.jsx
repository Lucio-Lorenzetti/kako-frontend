import { Link } from "react-router-dom";
import PaginaPago from "../../components/PaginaPago";

export default function PagoFailure() {
  return (
    <PaginaPago
      titulo="¡Pago fallido!"
      texto="Tu reserva no pudo ser confirmada. Por favor, intentá nuevamente."
    >
      <Link to="/" className="hm-btn hm-btn--primary hm-btn--ancho">Volver al inicio</Link>
    </PaginaPago>
  );
}
