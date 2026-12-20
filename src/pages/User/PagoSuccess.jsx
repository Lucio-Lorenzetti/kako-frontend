import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/api";
import { parseFechaLocal } from "../../utils/fechas";
import "../../styles/User/Pagos.css";
import Logo from "../../assets/Logo-Color.png";
import CopyRight from "../../components/Home/CopyRight";

const WHATSAPP_PHONE = "5492915024986";
const INTENTOS_MAX = 10;
const INTERVALO_MS = 3000;

function mapReservaBackend(data) {
  return {
    nombre_jugador: data.nombre_jugador,
    whatsapp: data.whatsapp,
    cantidad_jugadores: data.cantidad_jugadores,
    buscar_pareja: data.buscar_pareja,
    necesita_paleta: data.necesita_paleta,
    dia: parseFechaLocal(data.turno.fecha).toLocaleDateString("es-AR"),
    hora: data.turno.hora.slice(0, 5),
    cancha: data.turno.cancha,
  };
}

export default function PagoSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("payment_id") || searchParams.get("collection_id");

  // "verificando" | "confirmado" | "sin_confirmar"
  const [estado, setEstado] = useState(paymentId ? "verificando" : "sin_confirmar");
  const [reserva, setReserva] = useState(null);
  const [wpEnviado, setWpEnviado] = useState(false);

  // Solo damos el pago por bueno cuando el backend ya tiene la reserva creada
  // por el webhook de Mercado Pago: consultamos cada 3 s, hasta 10 veces.
  useEffect(() => {
    if (!paymentId) return;

    let cancelado = false;
    let timer;
    let intentos = 0;

    const consultar = async () => {
      intentos += 1;
      try {
        const res = await api.get(`/pagos/${encodeURIComponent(paymentId)}`);
        if (cancelado) return;
        if (res.data?.estado === "confirmado" && res.data.reserva?.turno) {
          setReserva(mapReservaBackend(res.data.reserva));
          setEstado("confirmado");
          return;
        }
      } catch (err) {
        if (cancelado) return;
        console.error("No se pudo consultar el pago:", err);
      }

      if (intentos >= INTENTOS_MAX) {
        setEstado("sin_confirmar");
      } else {
        timer = setTimeout(consultar, INTERVALO_MS);
      }
    };

    consultar();

    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [paymentId]);

  if (estado === "verificando") {
    return (
      <>
        <section className="pagos-section">
          <div className="overlay-pagos">
            <img src={Logo} alt="Logo cancha" className="logo" />
            <h1 className="pagoExitoso">Verificando tu pago…</h1>
            <h3 className="subtitulo-pago">Esto puede tardar unos segundos.</h3>
          </div>
        </section>
        <CopyRight />
      </>
    );
  }

  const message = reserva
    ? `
Se realizó una nueva reserva...

Jugador: ${reserva.nombre_jugador}
Celular: ${reserva.whatsapp}
Cantidad de jugadores: ${reserva.cantidad_jugadores}
Necesita buscar pareja: ${reserva.buscar_pareja ? "Sí" : "No"}
Necesita que se preste paleta: ${reserva.necesita_paleta ? "Sí" : "No"}

Día: ${reserva.dia}
Hora: ${reserva.hora}
Cancha: ${reserva.cancha}
`
    : `
Hola! Hice un pago por una reserva y todavía no me figura confirmado.${paymentId ? `\nNúmero de operación: ${paymentId}` : ""}
`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;

  return (
    <>
    <section className="pagos-section">
      <div className="overlay-pagos">
        <img src={Logo} alt="Logo cancha" className="logo" />

        {reserva ? (
          <>
            <h1 className="pagoExitoso">¡Pago recibido!</h1>
            <h3 className="subtitulo-pago">
              Último paso: enviá la reserva por WhatsApp para confirmar el turno.
            </h3>
          </>
        ) : (
          <>
            <h1 className="pagoExitoso">Todavía no confirmamos tu pago</h1>
            <h3 className="subtitulo-pago">
              Todavía no recibimos la confirmación de Mercado Pago.
              {paymentId
                ? ` Si ya pagaste, escribinos por WhatsApp con este número de operación: ${paymentId}.`
                : " Si ya pagaste, escribinos por WhatsApp y lo revisamos."}
            </h3>
          </>
        )}

        <div className="pagos-box">
          {!wpEnviado ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-general btn-wp"
              onClick={() => setWpEnviado(true)}
            >
              {reserva ? "Enviar reserva por WhatsApp" : "Escribir por WhatsApp"}
            </a>
          ) : (
            <button
              className="btn-general btn-volver"
              onClick={() => navigate("/")}
            >
              Volver al inicio
            </button>
          )}
        </div>
      </div>
    </section>
    <CopyRight />
    </>
  );
}
