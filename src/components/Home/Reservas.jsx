import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Fondo from "../../assets/web/turnos.webp";
import FondoMovil from "../../assets/web/turnos-movil.webp";
import FondoSeccion from "./FondoSeccion";
import { aparecer } from "../../utils/aparecer";
import "../../styles/User/Home.css";

// Hoy la reserva online es solo para la cancha interior.
const CANCHA = "interior";

// La API manda montos como string decimal ("14000.00"), por eso se convierte a número.
const formatearPrecio = (valor) => {
  const n = Number(valor);
  return valor === "..." || Number.isNaN(n)
    ? valor
    : `$${n.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;
};

// Formato YYYY-MM-DD en horario LOCAL.
// Ojo: toISOString() pasa a UTC y en Argentina (UTC-3) adelanta la fecha un día.
const aFechaLocalStr = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const Reservas = () => {
  const [turnos, setTurnos] = useState([]);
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
        // El backend puede devolver {turnos:[], precios:{}} o solo el array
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

    // Respaldo para precios si /turnos no los trae
    api.get("/precios-publicos")
      .then((res) => setPrecios(res.data))
      .catch((err) => console.error("Error precios:", err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const precio = precios ? (precios.interior ?? 0) : "...";
  const sena = precios ? (precios.sena_interior ?? 0) : "...";
  const canchaHabilitada = precios ? precios.habilitada_interior !== false : true;

  // Los 7 días desde hoy, siempre visibles aunque no tengan turnos cargados.
  const hoy = new Date();
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() + i);
    return aFechaLocalStr(d);
  });

  // turnosPorDia[fecha][hh:mm] = turno
  const turnosPorDia = {};
  const horasSet = new Set();
  turnos.forEach((t) => {
    if (!t.fecha || !t.cancha || !t.hora) return;
    if (t.cancha.toLowerCase() !== CANCHA) return;
    const fecha = t.fecha.split("T")[0];
    if (!dias.includes(fecha)) return;
    const hora = t.hora.slice(0, 5);
    if (!turnosPorDia[fecha]) turnosPorDia[fecha] = {};
    turnosPorDia[fecha][hora] = t;
    horasSet.add(hora);
  });
  // Columnas: todos los horarios de la semana, así quedan alineados entre días.
  const horas = [...horasSet].sort();

  const estaLibre = (t) => t.estado === "disponible" && !t.retenido;

  // El primer turno libre que todavía no empezó: se marca en la grilla
  const proximoLibre = dias
    .flatMap((fecha) => horas.map((hora) => ({ t: turnosPorDia[fecha]?.[hora], inicio: `${fecha}T${hora}:00` })))
    .find(({ t, inicio }) => t && estaLibre(t) && new Date(inicio) > hoy)?.t;

  const etiquetaDia = (fecha) => {
    const d = new Date(`${fecha}T00:00:00`);
    return {
      semana: d.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", ""),
      numero: d.getDate(),
    };
  };

  const contenido = () => {
    if (loading) return <p className="hm-empty">Cargando turnos...</p>;
    if (errorCarga) {
      return (
        <div className="hm-empty">
          <p className="hm-error">No pudimos cargar los turnos.</p>
          <button type="button" className="hm-btn hm-btn--primary" onClick={cargarDatos}>
            Reintentar
          </button>
        </div>
      );
    }
    if (!canchaHabilitada) {
      return <p className="hm-empty">Por ahora la cancha no toma reservas online.</p>;
    }
    return (
      <>
        <div
          className="hm-filas"
          style={{
            "--hm-cols": Math.max(horas.length, 1),
            // En celular el día cuenta como una celda más, repartida en dos filas parejas
            "--hm-cols-movil": Math.ceil((horas.length + 1) / 2),
          }}
        >
          {dias.map((fecha, fila) => {
            const e = etiquetaDia(fecha);
            const delDia = turnosPorDia[fecha];
            return (
              <div key={fecha} ref={aparecer} className="hm-fila" style={{ "--fila": fila }}>
                <div className="hm-fila__dia">
                  <small>{e.semana}</small>
                  <strong>{e.numero}</strong>
                </div>
                {!delDia ? (
                  <p className="hm-fila__vacia">Sin turnos cargados para este día.</p>
                ) : (
                  <div className="hm-slots">
                    {horas.map((hora, col) => {
                      const t = delDia[hora];
                      if (!t) {
                        return (
                          <span key={hora} className="hm-slot hm-slot--nada" aria-hidden="true">
                            –
                          </span>
                        );
                      }
                      const libre = estaLibre(t);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`hm-slot${t === proximoLibre ? " hm-slot--proximo" : ""}`}
                          style={{ "--col": col }}
                          disabled={!libre}
                          title={t.retenido ? "Otra persona lo está pagando" : undefined}
                          aria-label={`${libre ? "Reservar" : "No disponible"} el ${e.semana} ${e.numero} a las ${hora}`}
                          onClick={() => irAReservar(t)}
                        >
                          {hora}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="hm-leyenda" aria-hidden="true">
          <span className="libre">Libre</span>
          <span className="ocupado">Ocupado</span>
          {proximoLibre && <span className="proximo">Próximo libre</span>}
        </div>
      </>
    );
  };

  return (
    <section id="turnos" className="hm-screen hm-turnos" aria-labelledby="hm-turnos-titulo">
      <FondoSeccion src={Fondo} srcMovil={FondoMovil} />
      <div className="hm-section__inner hm-glass hm-turnos__panel">
        <div className="hm-turnos__head">
          <div>
            <p className="hm-eyebrow">Cancha interior</p>
            <h2 id="hm-turnos-titulo">Turnos de los próximos 7 días</h2>
            <p className="hm-section__lead">
              Elegí un horario libre para reservar. La seña se paga online.
            </p>
          </div>
          <div className="hm-chips">
            <div className="hm-chip">
              Turno
              <strong>{formatearPrecio(precio)}</strong>
            </div>
            <div className="hm-chip">
              Seña por turno
              <strong>{formatearPrecio(sena)}</strong>
            </div>
          </div>
        </div>

        {contenido()}
      </div>
    </section>
  );
};

export default Reservas;
