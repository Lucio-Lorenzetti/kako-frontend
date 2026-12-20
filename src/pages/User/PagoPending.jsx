import { useNavigate } from "react-router-dom";
import "../../styles/User/Pagos.css";
import Logo from "../../assets/Logo-Color.png";
import CopyRight from "../../components/Home/CopyRight";

export default function PagoPending() {
  const navigate = useNavigate();

  return (
    <>
    <section className="pagos-section">
      <div className="overlay-pagos">
        <img src={Logo} alt="Logo cancha" className="logo" />
        <h1 className="pagoExitoso">Pago en proceso</h1>
        <h3 className="subtitulo-pago">
          Tu pago está en proceso. Te avisamos por WhatsApp cuando se acredite.
        </h3>
        <div className="pagos-box">
          <button className="btn-general btn-volver" onClick={() => navigate("/")}>
            Volver al inicio
          </button>
        </div>
      </div>
    </section>
    <CopyRight />
    </>
  );
}
