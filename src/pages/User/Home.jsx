import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "../../components/Home/Header";
import Index from "../../components/Home/Index";
import Reservas from "../../components/Home/Reservas";
import Servicios from "../../components/Home/Servicios";
import ComoReservar from "../../components/Home/ComoReservar";
import Contacto from "../../components/Home/Contacto";
import CopyRight from "../../components/Home/CopyRight";
import "../../styles/Globals.css";

// Cada sección trae su propio id (inicio, turnos, servicios, como-reservar, contacto).
// Así no hay ids repetidos ni secciones envolviendo a otras.
const Home = () => {
  const { hash } = useLocation();

  // Si se llega con un ancla (ej. /#turnos desde otra página), ir a esa sección.
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [hash]);

  return (
    <div className="home-main-container">
      <Header />
      <main>
        <Index />
        <Reservas />
        <Servicios />
        <ComoReservar />
        <Contacto />
      </main>
      <CopyRight />
    </div>
  );
};

export default Home;
