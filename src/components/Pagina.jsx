import Header from "./Home/Header";
import CopyRight from "./Home/CopyRight";
import FondoSeccion from "./Home/FondoSeccion";

// Base de las páginas públicas fuera de la home: foto a pantalla completa y un
// panel translúcido en el centro. ancho: "chico" (formularios) | "grande"
export default function Pagina({ fondo, fondoMovil, ancho = "chico", header = true, children }) {
  return (
    <>
      {header && <Header />}
      <main className="hm-screen">
        <FondoSeccion src={fondo} srcMovil={fondoMovil} lazy={false} />
        <div className={`hm-glass pg-panel pg-panel--${ancho}`}>{children}</div>
      </main>
      <CopyRight />
    </>
  );
}
