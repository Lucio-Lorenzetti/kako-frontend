import { useNavigate } from "react-router-dom";
import Pagina from "../../components/Pagina";
import CambiarPassword from "../../components/Account/CambiarPassword";
import { useAuth } from "../../context/AuthContext";
import Fondo from "../../assets/web/pasos.webp";
import FondoMovil from "../../assets/web/pasos-movil.webp";

export default function Perfil() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil}>
      <h1>Mi cuenta</h1>
      <CambiarPassword />
      <p className="pg-link">
        <button type="button" className="hm-btn hm-btn--ghost hm-btn--ancho" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </p>
    </Pagina>
  );
}
