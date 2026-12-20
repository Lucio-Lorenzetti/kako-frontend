import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Guarda de rutas. AuthProvider no renderiza a sus hijos mientras valida el
// token contra /me (muestra el splash), asi que cuando esto se monta "user"
// ya es el definitivo: no hace falta esperar nada mas aca.
export default function RutaPrivada({ roles, loginPath = "/login", children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to={loginPath}
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
