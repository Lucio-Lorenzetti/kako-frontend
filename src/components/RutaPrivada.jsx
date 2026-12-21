import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Splash from "./Splash";

// Guarda de rutas. Mientras AuthProvider valida el token contra /me muestra el
// splash, para no redirigir al login a alguien que si tiene la sesion iniciada.
export default function RutaPrivada({ roles, loginPath = "/login", children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (!user && loading) return <Splash />;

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
