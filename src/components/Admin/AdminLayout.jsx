import { useLocation } from "react-router-dom";
import Header from "./Header";
import CopyRight from "../Home/CopyRight";
import FondoSeccion from "../Home/FondoSeccion";
import Hero from "../../assets/web/hero.webp";
import HeroMovil from "../../assets/web/hero-movil.webp";
import Turnos from "../../assets/web/turnos.webp";
import TurnosMovil from "../../assets/web/turnos-movil.webp";
import Servicios from "../../assets/web/servicios.webp";
import ServiciosMovil from "../../assets/web/servicios-movil.webp";
import Pasos from "../../assets/web/pasos.webp";
import PasosMovil from "../../assets/web/pasos-movil.webp";

const FONDOS = {
  reservas: [Servicios, ServiciosMovil],
  usuarios: [Hero, HeroMovil],
  turnos: [Pasos, PasosMovil],
  ayuda: [Pasos, PasosMovil],
  perfil: [Servicios, ServiciosMovil],
  estadisticas: [Turnos, TurnosMovil],
};

export default function AdminLayout({ children }) {
  const pantalla = useLocation().pathname.split("/")[2];
  const [fondo, fondoMovil] = FONDOS[pantalla] || [Hero, HeroMovil];

  return (
    <>
      <Header />
      <main className="hm-screen">
        <FondoSeccion src={fondo} srcMovil={fondoMovil} lazy={false} />
        {children}
      </main>
      <CopyRight />
    </>
  );
}
