import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import "../../styles/User/Reservas.css";

const Reserva = () => {
  const [turnos, setTurnos] = useState([]);
  const [canchaSeleccionada, setCanchaSeleccionada] = useState("interior");
  const [precios, setPrecios] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const irAReservar = (turno) => {
    if (isAuthenticated) {
      navigate(`/reservar/${turno.id}`, { state: { turno } });
    } else {
      navigate("/login", { state: { from: `/reservar/${turno.id}`, turno } });
    }
  };

  const cargarDatos = () => {
    setLoading(true);
    setErrorCarga(false);
    api.get("/turnos")
      .then((res) => {
        // Manejamos si el backend devuelve {turnos:[], precios:{}} o solo el array
        const dataTurnos = res.data.turnos || (Array.isArray(res.data) ? res.data : []);
        const dataPrecios = res.data.precios || null;
        
        setTurnos(dataTurnos);
        if (dataPrecios) setPrecios(dataPrecios);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando datos:", err);
        setErrorCarga(true);
        setLoading(false);
      });

    // Petición de respaldo para precios si el endpoint /turnos no los trae
    api.get("/precios-publicos")
      .then((res) => setPrecios(res.data))
      .catch((err) => console.error("Error precios:", err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Lógica de Precios Segura
  const info = precios ? {
    precio: canchaSeleccionada === "interior" ? (precios.interior ?? 0) : (precios.exterior ?? 0),
    sena: canchaSeleccionada === "interior" ? (precios.sena_interior ?? 0) : (precios.sena_exterior ?? 0)
  } : { precio: "...", sena: "..." };

  const canchaHabilitada = precios
    ? (canchaSeleccionada === "interior"
        ? precios.habilitada_interior
        : precios.habilitada_exterior) !== false
    : true;

  const formatearPrecio = (valor) =>
    typeof valor === "number" ? valor.toLocaleString("es-AR") : valor;

  // Lógica de Fechas (Formato YYYY-MM-DD, en horario LOCAL)
  // Ojo: toISOString() convierte a UTC y en Argentina (UTC-3) eso puede
  // adelantar la fecha, corriendo toda la semana un día para adelante.
  const aFechaLocalStr = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const ahora = new Date();
  const hoyStr = aFechaLocalStr(ahora);

  const limiteDate = new Date(ahora);
  limiteDate.setDate(ahora.getDate() + 6); // Ver 7 días a futuro (hoy incluido)
  const limiteStr = aFechaLocalStr(limiteDate);

  // Filtro de Turnos
  const turnosFiltrados = turnos.filter((t) => {
    if (!t.fecha || !t.cancha) return false;
    const fechaT = t.fecha.split("T")[0];
    const canchaT = t.cancha.toLowerCase();
    const buscada = canchaSeleccionada.toLowerCase();

    return canchaT === buscada && fechaT >= hoyStr && fechaT <= limiteStr;
  });

  // Agrupar por día
  const turnosPorDia = turnosFiltrados.reduce((acc, t) => {
    const key = t.fecha.split("T")[0];
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  return (
    <section id="reserva" className="reservas-section">
      <h1>Reservá tu Turno en nuestra Cancha {canchaSeleccionada === "interior" ? "Interior" : "de Blindex"}</h1>
      
      <div className="precios-info">
        <p>
          El valor del turno es de <strong>${formatearPrecio(info.precio)}</strong>.<br />
          La reserva se confirma abonando una seña de <strong>${formatearPrecio(info.sena)}</strong>.<br />
          Si tenés alguna duda, podés comunicarte con nosotros por WhatsApp.
        </p>
      </div>

      {loading ? <p>Cargando turnos...</p> : errorCarga ? (
        <div>
          <p className="error">No pudimos cargar los turnos.</p>
          <button type="button" onClick={cargarDatos}>Reintentar</button>
        </div>
      ) : !canchaHabilitada ? (
        <p>Por ahora la cancha no toma reservas online.</p>
      ) : (
        <div className="reserva-container">
          {Object.keys(turnosPorDia).length > 0 ? (
            Object.entries(turnosPorDia).map(([fecha, lista]) => (
              <div key={fecha} className="reserva-dia">
                <h3>{new Date(`${fecha}T00:00:00`).toLocaleDateString("es-AR", { weekday: "long", day: "numeric" })}</h3>
                <div className="turnos-lista">
                  {lista.sort((a,b) => a.hora.localeCompare(b.hora)).map((t) => (
                    <button 
                      key={t.id} 
                      className={`turno ${t.estado}`}
                      disabled={t.estado !== "disponible" || t.retenido}
                      title={t.retenido ? "Otra persona lo está pagando" : undefined}
                      onClick={() => irAReservar(t)}
                    >
                      {t.hora.slice(0, 5)}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : <p>No hay turnos disponibles para esta cancha en los próximos días.</p>}
        </div>
      )}
    </section>
  );
};

export default Reserva;