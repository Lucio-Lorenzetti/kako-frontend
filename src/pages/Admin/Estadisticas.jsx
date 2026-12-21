// src/pages/Admin/Estadisticas.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Estadisticas() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role !== "developer") {
      navigate("/admin/dashboard");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user || user.role !== "developer") return;

    api
      .get("/admin/estadisticas/uso-sistema")
      .then((res) => {
        setStats(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error API:", err.response?.data || err.message);
        setError("Error al cargar las estadísticas");
        setLoading(false);
      });
  }, [user]);

  if (!user || user.role !== "developer") return null;

  const cards = stats && [
    {
      label: "Reservas de clientes (total histórico)",
      value: stats.reservas_cliente_total,
      hint: "Reservas pagadas online desde que existe el sistema.",
    },
    {
      label: "Turnos cargados a mano (total histórico)",
      value: stats.turnos_reservados_manual_total,
      hint: "Turnos que un admin marcó reservado sin pago, desde que existe el sistema.",
    },
  ];

  return (
    <div className="pn-pagina">
      <div className="hm-glass pn-panel">
        <h1>Estadísticas</h1>
        <p className="pn-bajada">
          Uso real del sistema: reservas de clientes vs. cargas manuales.
        </p>

        {loading && <p>Cargando estadísticas...</p>}
        {error && <p className="pg-aviso pg-aviso--error" role="alert">{error}</p>}

        {!loading && !error && cards && (
          <div className="pn-tarjetas">
            {cards.map((card) => (
              <div className="pn-tarjeta pn-dato" key={card.label}>
                <strong>{card.value}</strong>
                <span>{card.label}</span>
                <small>{card.hint}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
