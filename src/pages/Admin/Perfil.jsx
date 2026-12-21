import CambiarPassword from "../../components/Account/CambiarPassword";

export default function Perfil() {
  return (
    <div className="pn-pagina pn-pagina--chica">
      <div className="hm-glass pn-panel">
        <h1>Mi perfil</h1>
        <p className="pn-bajada">Cambiá tu contraseña de acceso.</p>
        <CambiarPassword />
      </div>
    </div>
  );
}
