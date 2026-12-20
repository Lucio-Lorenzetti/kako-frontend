import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "../../styles/Admin/Dashboard.css";
import "../../styles/Admin/GlobalsAdmin.css";

export default function Dashboard() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  // Precios por cancha
  const [precioInterior, setPrecioInterior] = useState("");
  const [precioExterior, setPrecioExterior] = useState("");
  const [savingInterior, setSavingInterior] = useState(false);
  const [savingExterior, setSavingExterior] = useState(false);
  const [senaInterior, setSenaInterior] = useState("");
  const [senaExterior, setSenaExterior] = useState("");

  // Estado de habilitación de canchas
  const [habilitadoInterior, setHabilitadoInterior] = useState(true);
  const [habilitadoExterior, setHabilitadoExterior] = useState(true);

  // Si la cancha exige que la reserva sea con 4 jugadores obligatoriamente
  const [requiere4Interior, setRequiere4Interior] = useState(false);
  const [requiere4Exterior, setRequiere4Exterior] = useState(false);

  // ───────────────────────────────
  // Cargar datos iniciales
  // ───────────────────────────────
  useEffect(() => {
    // Traer reservas de hoy
    api
      .get("/admin/reservas/hoy")
      .then((res) => {
        setReservas(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        setError("Error al cargar reservas de hoy");
        setLoading(false);
      });

    // Traer precios actuales (sin centavos, no nos interesan)
    api
      .get("/admin/precios")
      .then((res) => {
        setPrecioInterior(res.data.interior != null ? Math.round(res.data.interior) : "");
        setPrecioExterior(res.data.exterior != null ? Math.round(res.data.exterior) : "");
        setSenaInterior(res.data.sena_interior != null ? Math.round(res.data.sena_interior) : "");
        setSenaExterior(res.data.sena_exterior != null ? Math.round(res.data.sena_exterior) : "");
        setRequiere4Interior(!!res.data.requiere_4_jugadores_interior);
        setRequiere4Exterior(!!res.data.requiere_4_jugadores_exterior);
        setHabilitadoInterior(res.data.habilitada_interior !== false);
        setHabilitadoExterior(res.data.habilitada_exterior !== false);
      })
      .catch((err) => console.error(err.response?.data || err.message));
  }, []);

  // ───────────────────────────────
  // Alternar habilitación de canchas
  // ───────────────────────────────
  // Se guarda en el servidor: una cancha deshabilitada no muestra turnos ni acepta pagos
  const toggleCancha = (cancha) => {
    const actual = cancha === "Interior" ? habilitadoInterior : habilitadoExterior;
    const setHabilitado = cancha === "Interior" ? setHabilitadoInterior : setHabilitadoExterior;
    const nuevoEstado = !actual;

    api
      .put(`/admin/canchas/${cancha}/habilitada`, { habilitada: nuevoEstado })
      .then((res) => {
        const habilitada = res.data?.habilitada ?? nuevoEstado;
        setHabilitado(habilitada);
        alert(
          `La cancha ${cancha} ahora está ${
            habilitada ? "HABILITADA" : "DESHABILITADA"
          }.`
        );
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        alert(`No pudimos cambiar el estado de la cancha ${cancha}.`);
      });
  };

  // Alternar si la cancha exige 4 jugadores obligatoriamente (se guarda recien
  // al tocar "Guardar", junto con el precio y la seña de esa cancha)
  const toggleRequiere4 = (cancha) => {
    const actual = cancha === "Interior" ? requiere4Interior : requiere4Exterior;
    const nuevoValor = !actual;
    const setRequiere4 = cancha === "Interior" ? setRequiere4Interior : setRequiere4Exterior;

    setRequiere4(nuevoValor);
    alert(
      `Vas a dejar la cancha ${cancha} en modo "${
        nuevoValor ? "Solo 4 jugadores" : "Libre (2 o 4)"
      }".\nRecordá tocar "Guardar" para aplicar el cambio.`
    );
  };

  // Ancho del input de precio en función de la cantidad de dígitos, para que el número no se corte.
  // El input es border-box (padding 25px izq + 6px der + 4px borde = 35px), así que ese margen
  // se suma aparte del ancho en "ch" que ocupan los dígitos.
  const inputWidth = (valor) => `calc(${Math.max(String(valor ?? "").length, 1)}ch + 45px)`;

  // ───────────────────────────────
  // Expansión de filas
  // ───────────────────────────────
  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // ───────────────────────────────
  // Guardar precios por cancha con validación
  // ───────────────────────────────
  const handleGuardarPrecio = (cancha) => {
    const setSaving = cancha === "Interior" ? setSavingInterior : setSavingExterior;
    const montoPrecio = parseFloat(cancha === "Interior" ? precioInterior : precioExterior);
    const montoSena = parseFloat(cancha === "Interior" ? senaInterior : senaExterior);
    const requiere4 = cancha === "Interior" ? requiere4Interior : requiere4Exterior;

    // VALIDACIÓN: precio y seña completos (un campo vacío da NaN)
    if (isNaN(montoPrecio) || isNaN(montoSena)) {
      alert("Completá precio y seña antes de guardar.");
      return;
    }

    // VALIDACIÓN: La seña no puede ser mayor al precio
    if (montoSena > montoPrecio) {
      alert(`Error: La seña de la cancha ${cancha} no puede ser mayor al precio total ($${montoPrecio}).`);
      return; // Corta la ejecución aquí
    }

    // VALIDACIÓN OPCIONAL: Evitar números negativos
    if (montoPrecio < 0 || montoSena < 0) {
      alert("Los montos no pueden ser valores negativos.");
      return;
    }

    setSaving(true);
    api
      .put(`/admin/turnos/precio/${cancha}`, {
        precio: montoPrecio,
        sena: montoSena,
        requiere_4_jugadores: requiere4,
      })
      .then(() => {
        alert(`Configuración de cancha ${cancha} actualizada correctamente`);
        return api.get("/admin/precios");
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        alert("Error al actualizar el precio");
      })
      .finally(() => setSaving(false));
  };

  // ───────────────────────────────
  // Render principal
  // ───────────────────────────────
  return (
    <div className="dashboard-container">
      {/* Reservas de hoy */}
      <div className="general-card">
        <h3 className="general-title">Reservas de hoy</h3>
        {loading && <p>Cargando reservas...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!loading && !error && reservas.length === 0 && (
          <p>No hay reservas hoy.</p>
        )}
        {!loading && !error && reservas.length > 0 && (
          <div className="general-table-wrapper">
          <table className="general-table">
            <thead>
              <tr>
                <th>Horario</th>
                <th>Cancha</th>
                <th>Usuario</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((reserva) => (
                <React.Fragment key={reserva.id}>
                  <tr>
                    <td
                      className="cursor-pointer font-semibold"
                      onClick={() => toggleExpand(reserva.id)}
                    >
                      {reserva.turno?.hora?.slice(0, 5) || "—"}
                    </td>
                    <td>{reserva.turno?.cancha || "—"}</td>
                    <td>
                      {reserva.user?.nombre ??
                        reserva.nombre_jugador ??
                        "—"}
                    </td>
                    <td>
                      <button
                        onClick={() => toggleExpand(reserva.id)}
                        className="btn-secondary"
                      >
                        {expandedId === reserva.id
                          ? "Ocultar"
                          : "Ver detalles"}
                      </button>
                    </td>
                  </tr>
                  {expandedId === reserva.id && (
                    <tr>
                      <td colSpan="4" className="expanded-info">
                        <p>
                          <strong>Horario:</strong> {reserva.turno?.hora}
                        </p>
                        <p>
                          <strong>Cancha:</strong> {reserva.turno?.cancha}
                        </p>
                        <p>
                          <strong>Jugadores:</strong>{" "}
                          {reserva.cantidad_jugadores}
                        </p>
                        <p>
                          <strong>Paletas:</strong>{" "}
                          {reserva.prestar_paletas ? "Sí" : "No"}
                        </p>
                        <p>
                          <strong>Buscar pareja:</strong>{" "}
                          {reserva.buscar_pareja ? "Sí" : "No"}
                        </p>
                        <p>
                          <strong>Usuario:</strong>{" "}
                          {reserva.user?.nombre ??
                            reserva.nombre_jugador ??
                            "—"}
                        </p>
                        <p>
                          <strong>WhatsApp:</strong>{" "}
                          {reserva.user?.celular ??
                            reserva.whatsapp ??
                            "—"}
                        </p>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Precios y habilitación */}
      <div className="general-card precio-card">
        <h3 className="general-title">Turnos</h3>
        <div className="general-table-wrapper">
          <table className="general-table">
            <thead>
              <tr>
                <th>Cancha</th>
                <th>Estado</th>
                <th>Jugadores</th>
                <th>Precio Total</th>
                <th>Seña Requerida</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {/* FILA INTERIOR */}
              <tr>
            <td>Interior</td>
            <td>
              <button
                onClick={() => toggleCancha("Interior")}
                className={`btn-secondary ${habilitadoInterior ? "habilitada" : "deshabilitada"}`}
              >
                {habilitadoInterior ? "Habilitada" : "Deshabilitada"}
              </button>
            </td>
            <td>
              <button
                onClick={() => toggleRequiere4("Interior")}
                className="btn-secondary"
              >
                {requiere4Interior ? "Solo 4 jugadores" : "Libre (2 o 4)"}
              </button>
            </td>
            <td>
              {/* Contenedor para el símbolo pegado al input */}
              <div className="input-symbol-wrapper">
                <span className="input-symbol">$</span>
                <input
                  type="number"
                  step="1"
                  value={precioInterior}
                  onChange={(e) => setPrecioInterior(e.target.value)}
                  className="input-tablas"
                  style={{ width: inputWidth(precioInterior) }}
                />
              </div>
            </td>
            <td>
              <div className="input-symbol-wrapper">
                <span className="input-symbol">$</span>
                <input
                  type="number"
                  step="1"
                  value={senaInterior}
                  onChange={(e) => setSenaInterior(e.target.value)}
                  className={`input-tablas ${parseFloat(senaInterior) > parseFloat(precioInterior) ? "input-error" : ""}`}
                  style={{ width: inputWidth(senaInterior) }}
                />
              </div>
            </td>
            <td>
              <button
                onClick={() => handleGuardarPrecio("Interior")}
                className="btn-primary"
                disabled={savingInterior}
              >
                {savingInterior ? "Guardando..." : "Guardar"}
              </button>
            </td>
          </tr>
              {/* FILA EXTERIOR (Repite la misma lógica de "input-with-symbol") */}
              <tr>
            <td>Exterior</td>
            <td>
              <button
                onClick={() => toggleCancha("Exterior")}
                className={`btn-secondary ${habilitadoExterior ? "habilitada" : "deshabilitada"}`}
              >
                {habilitadoExterior ? "Habilitada" : "Deshabilitada"}
              </button>
            </td>
            <td>
              <button
                onClick={() => toggleRequiere4("Exterior")}
                className="btn-secondary"
              >
                {requiere4Exterior ? "Solo 4 jugadores" : "Libre (2 o 4)"}
              </button>
            </td>
            <td>
              {/* Contenedor para el símbolo pegado al input */}
              <div className="input-symbol-wrapper">
                <span className="input-symbol">$</span>
                <input
                  type="number"
                  step="1"
                  value={precioExterior}
                  onChange={(e) => setPrecioExterior(e.target.value)}
                  className="input-tablas"
                  style={{ width: inputWidth(precioExterior) }}
                />
              </div>
            </td>
            <td>
              <div className="input-symbol-wrapper">
                <span className="input-symbol">$</span>
                <input
                  type="number"
                  step="1"
                  value={senaExterior}
                  onChange={(e) => setSenaExterior(e.target.value)}
                  className={`input-tablas ${parseFloat(senaExterior) > parseFloat(precioExterior) ? "input-error" : ""}`}
                  style={{ width: inputWidth(senaExterior) }}
                />
              </div>
            </td>
            <td>
              <button
                onClick={() => handleGuardarPrecio("Exterior")}
                className="btn-primary"
                disabled={savingExterior}
              >
                {savingExterior ? "Guardando..." : "Guardar"}
              </button>
            </td>
          </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
