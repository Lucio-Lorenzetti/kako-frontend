import Logo from "../assets/web/logo-blanco.webp";

// Pantalla de espera: mientras se valida la sesión en una ruta privada o se baja el código de una página
export default function Splash() {
  return (
    <div className="auth-splash">
      <img src={Logo} alt="Kako Padel" className="auth-splash-logo" />
      <span className="auth-splash-spinner" aria-hidden="true"></span>
    </div>
  );
}
