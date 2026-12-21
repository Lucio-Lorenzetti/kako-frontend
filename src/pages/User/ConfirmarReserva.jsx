import { Link, useLocation, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import MercadoPagoButton from "../../components/Home/MercadoPagoButton";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { parseFechaLocal } from "../../utils/fechas";
import Pagina from "../../components/Pagina";
import Fondo from "../../assets/web/servicios.webp";
import FondoMovil from "../../assets/web/servicios-movil.webp";

const ConfirmarReserva = () => {
  const location = useLocation();
  const { id } = useParams();
  const { user } = useAuth();

  const [turno, setTurno] = useState(location.state?.turno || null);
  const [precios, setPrecios] = useState(null);
  const [jugadores, setJugadores] = useState("2");
  const [buscoPareja, setBuscoPareja] = useState("false");
  const [prestamoPaletas, setPrestamoPaletas] = useState("false");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Prellenar el número de teléfono si el usuario lo tiene guardado
  useEffect(() => {
    if (user?.whatsapp && /^\d{10}$/.test(user.whatsapp)) {
      setTelefono(user.whatsapp);
    }
  }, [user]);

  // 🔹 Cargar datos del turno si no vinieron por props
  useEffect(() => {
    if (!turno && id) {
      setLoading(true);
      api
        .get(`/turnos/${id}`)
        .then((res) => setTurno(res.data))
        .catch((err) => {
          console.error("Error cargando turno:", err);
          setError("No se pudo cargar el turno seleccionado.");
        })
        .finally(() => setLoading(false));
    }
  }, [id, turno]);

  // 🔹 Saber si la cancha del turno exige reservar con 4 jugadores
  useEffect(() => {
    api
      .get("/precios-publicos")
      .then((res) => setPrecios(res.data))
      .catch((err) => console.error("Error cargando precios:", err));
  }, []);

  const requiere4 = turno && precios
    ? !!(turno.cancha === "Interior"
        ? precios.requiere_4_jugadores_interior
        : precios.requiere_4_jugadores_exterior)
    : false;

  useEffect(() => {
    if (requiere4) setJugadores("4");
  }, [requiere4]);

  const isFormValid = () => {
    if (!turno || !turno.id || !(Number(turno.sena) > 0)) {
      return false;
    }

    // Solo validamos que el número tenga 10 dígitos
    if (!telefono || telefono.length !== 10) {
      return false;
    }

    return true;
  };

  const handleConfirmar = (e) => {
    e.preventDefault();
  };

  const base = { fondo: Fondo, fondoMovil: FondoMovil };

  if (!turno) {
    const buscando = loading || !error;
    return (
      <Pagina {...base}>
        <h1>{buscando ? "Cargando turno..." : "No encontramos ese turno"}</h1>
        {!buscando && (
          <>
            <p className="pg-texto">Puede que ya no esté disponible. Elegí otro horario.</p>
            <Link to="/#turnos" className="hm-btn hm-btn--primary hm-btn--ancho">Ver turnos</Link>
          </>
        )}
      </Pagina>
    );
  }

  return (
    <Pagina {...base} ancho="grande">
      <h1>{user ? `Hola ${user.name}, confirmá tu reserva` : "Cargando tus datos..."}</h1>

      <div className="pg-reserva">
        <form className="pg-form" onSubmit={handleConfirmar}>
          <label className="hm-campo">
            Nº de WhatsApp
            <input
              type="tel"
              autoComplete="tel-national"
              placeholder="Ej: 2915551234"
              value={telefono}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setTelefono(value);
              }}
              maxLength="10"
              required
            />
          </label>

          <label className="hm-campo">
            Cantidad de jugadores
            <select
              value={jugadores}
              onChange={(e) => setJugadores(e.target.value)}
              required
              disabled={requiere4}
            >
              {!requiere4 && <option value="2">2</option>}
              <option value="4">4</option>
            </select>
          </label>
          {requiere4 && (
            <p className="pg-aviso">
              Actualmente esta cancha está habilitada solo para reservas de 4 jugadores.
            </p>
          )}

          <label className="hm-campo">
            ¿Necesitás paleta?
            <select
              value={prestamoPaletas}
              onChange={(e) => setPrestamoPaletas(e.target.value)}
              required
            >
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </label>

          <label className="hm-campo">
            ¿Buscás pareja?
            <select
              value={buscoPareja}
              onChange={(e) => setBuscoPareja(e.target.value)}
              required
            >
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </label>

          <div className="pg-pago">
            {isFormValid() ? (
              <MercadoPagoButton
                reservaData={{
                  turno_id: turno.id,
                  cantidad_jugadores: jugadores,
                  buscar_pareja: buscoPareja === "true",
                  whatsapp: telefono,
                  necesita_paleta: prestamoPaletas === "true",
                }}
              />
            ) : (
              <>
                <button type="button" className="hm-btn hm-btn--primary hm-btn--ancho" disabled>
                  Completá los datos para pagar
                </button>
                <p className="pg-aviso">
                  {telefono.length !== 10
                    ? "Ingresá tu WhatsApp de 10 dígitos para pagar."
                    : "No pudimos calcular la seña de este turno. Probá con otro horario."}
                </p>
              </>
            )}
          </div>
        </form>

        <dl className="pg-turno">
          <div>
            <dt>Fecha</dt>
            <dd>{parseFechaLocal(turno.fecha).toLocaleDateString("es-AR")}</dd>
          </div>
          <div>
            <dt>Hora</dt>
            <dd>{turno.hora.slice(0, 5)} hs</dd>
          </div>
          <div>
            <dt>Cancha</dt>
            <dd>{turno.cancha}</dd>
          </div>
          <div>
            <dt>Seña a pagar</dt>
            <dd>${Number(turno.sena).toLocaleString("es-AR")}</dd>
          </div>
        </dl>
      </div>
    </Pagina>
  );
};

export default ConfirmarReserva;
