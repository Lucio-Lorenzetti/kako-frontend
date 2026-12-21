import React, { useEffect, useState } from "react";
import api from "../../api/api";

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
  // El input es border-box: el relleno y el borde se suman aparte de los dígitos ("ch").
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
    <div className="pn-pagina">
      {/* Reservas de hoy */}
      <div className="hm-glass pn-panel">
        <h2>Reservas de hoy</h2>
        {loading && <p>Cargando reservas...</p>}
        {error && <p className="pg-aviso pg-aviso--error" role="alert">{error}</p>}
        {!loading && !error && reservas.length === 0 && (
          <p>No hay reservas hoy.</p>
        )}
        {!loading && !error && reservas.length > 0 && (
          <div className="pn-tabla">
          <table>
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
                    <td data-label="Horario">{reserva.turno?.hora?.slice(0, 5) || "—"}</td>
                    <td data-label="Cancha">{reserva.turno?.cancha || "—"}</td>
                    <td data-label="Usuario">
                      {reserva.user?.nombre ??
                        reserva.nombre_jugador ??
                        "—"}
                    </td>
                    <td data-label="Acción">
                      <button
                        onClick={() => toggleExpand(reserva.id)}
                        className="hm-btn hm-btn--ghost hm-btn--chico"
                      >
                        {expandedId === reserva.id
                          ? "Ocultar"
                          : "Ver detalles"}
                      </button>
                    </td>
                  </tr>
                  {expandedId === reserva.id && (
                    <tr>
                      <td colSpan="4">
                        <dl className="pn-detalle">
                          <div>
                            <dt>Horario</dt>
                            <dd>{reserva.turno?.hora}</dd>
                          </div>
                          <div>
                            <dt>Cancha</dt>
                            <dd>{reserva.turno?.cancha}</dd>
                          </div>
                          <div>
                            <dt>Jugadores</dt>
                            <dd>{reserva.cantidad_jugadores}</dd>
                          </div>
                          <div>
                            <dt>Paletas</dt>
                            <dd>{reserva.prestar_paletas ? "Sí" : "No"}</dd>
                          </div>
                          <div>
                            <dt>Buscar pareja</dt>
                            <dd>{reserva.buscar_pareja ? "Sí" : "No"}</dd>
                          </div>
                          <div>
                            <dt>Usuario</dt>
                            <dd>{reserva.user?.nombre ?? reserva.nombre_jugador ?? "—"}</dd>
                          </div>
                          <div>
                            <dt>WhatsApp</dt>
                            <dd>{reserva.user?.celular ?? reserva.whatsapp ?? "—"}</dd>
                          </div>
                        </dl>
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
      <div className="hm-glass pn-panel">
        <h2>Turnos</h2>
        <div className="pn-tabla">
          <table>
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
            <td data-label="Cancha">Interior</td>
            <td data-label="Estado">
              <button
                onClick={() => toggleCancha("Interior")}
                className={`hm-btn hm-btn--chico ${habilitadoInterior ? "hm-btn--ghost" : "hm-btn--peligro"}`}
              >
                {habilitadoInterior ? "Habilitada" : "Deshabilitada"}
              </button>
            </td>
            <td data-label="Jugadores" className="pn-ancho">
              <button
                onClick={() => toggleRequiere4("Interior")}
                className="hm-btn hm-btn--ghost hm-btn--chico"
              >
                {requiere4Interior ? "Solo 4 jugadores" : "Libre (2 o 4)"}
              </button>
            </td>
            <td data-label="Precio total">
              {/* Contenedor para el símbolo pegado al input */}
              <div className="pn-precio">
                <span>$</span>
                <input
                  type="number"
                  step="1"
                  aria-label="Precio total, cancha Interior"
                  value={precioInterior}
                  onChange={(e) => setPrecioInterior(e.target.value)}
                  className="pn-control"
                  style={{ width: inputWidth(precioInterior) }}
                />
              </div>
            </td>
            <td data-label="Seña requerida">
              <div className="pn-precio">
                <span>$</span>
                <input
                  type="number"
                  step="1"
                  aria-label="Seña, cancha Interior"
                  value={senaInterior}
                  onChange={(e) => setSenaInterior(e.target.value)}
                  className={`pn-control ${parseFloat(senaInterior) > parseFloat(precioInterior) ? "con-error" : ""}`}
                  style={{ width: inputWidth(senaInterior) }}
                />
              </div>
            </td>
            <td data-label="Acción" className="pn-ancho">
              <button
                onClick={() => handleGuardarPrecio("Interior")}
                className="hm-btn hm-btn--primary hm-btn--chico"
                disabled={savingInterior}
              >
                {savingInterior ? "Guardando..." : "Guardar"}
              </button>
            </td>
          </tr>
              {/* FILA EXTERIOR (Repite la misma lógica de "input-with-symbol") */}
              <tr>
            <td data-label="Cancha">Exterior</td>
            <td data-label="Estado">
              <button
                onClick={() => toggleCancha("Exterior")}
                className={`hm-btn hm-btn--chico ${habilitadoExterior ? "hm-btn--ghost" : "hm-btn--peligro"}`}
              >
                {habilitadoExterior ? "Habilitada" : "Deshabilitada"}
              </button>
            </td>
            <td data-label="Jugadores" className="pn-ancho">
              <button
                onClick={() => toggleRequiere4("Exterior")}
                className="hm-btn hm-btn--ghost hm-btn--chico"
              >
                {requiere4Exterior ? "Solo 4 jugadores" : "Libre (2 o 4)"}
              </button>
            </td>
            <td data-label="Precio total">
              {/* Contenedor para el símbolo pegado al input */}
              <div className="pn-precio">
                <span>$</span>
                <input
                  type="number"
                  step="1"
                  aria-label="Precio total, cancha Exterior"
                  value={precioExterior}
                  onChange={(e) => setPrecioExterior(e.target.value)}
                  className="pn-control"
                  style={{ width: inputWidth(precioExterior) }}
                />
              </div>
            </td>
            <td data-label="Seña requerida">
              <div className="pn-precio">
                <span>$</span>
                <input
                  type="number"
                  step="1"
                  aria-label="Seña, cancha Exterior"
                  value={senaExterior}
                  onChange={(e) => setSenaExterior(e.target.value)}
                  className={`pn-control ${parseFloat(senaExterior) > parseFloat(precioExterior) ? "con-error" : ""}`}
                  style={{ width: inputWidth(senaExterior) }}
                />
              </div>
            </td>
            <td data-label="Acción" className="pn-ancho">
              <button
                onClick={() => handleGuardarPrecio("Exterior")}
                className="hm-btn hm-btn--primary hm-btn--chico"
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
