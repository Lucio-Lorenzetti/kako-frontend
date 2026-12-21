import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

// El backend usa Laravel Sanctum con Bearer tokens (no cookies), asi que
// la sesion se reconstruye aca en el front: al montar la app, si hay un
// token guardado se valida contra /me. Las paginas publicas se muestran sin
// esperar esa respuesta; las privadas esperan en RutaPrivada.
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    // Si mientras tanto inicio sesion de nuevo, esta respuesta ya no vale
    const vigente = () => localStorage.getItem("token") === token;

    api
      .get("/me")
      .then((res) => vigente() && setUser(res.data))
      .catch((err) => {
        if (err.response?.status === 401 && vigente()) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
          // No navegamos: las rutas privadas redirigen solas (RutaPrivada) y
          // las publicas, como la home, siguen visibles.
        }
      })
      .finally(() => setLoading(false));
    // Solo debe correr una vez, al montar la app.
  }, []);

  const login = (token, userData = null) => {
    localStorage.setItem("token", token);
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    }
    setUser(userData);
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("reserva_pendiente");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      // Mientras se valida el token se lo da por bueno: si no sirve, RutaPrivada redirige
      value={{ user, loading, isAuthenticated: !!user || loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>");
  }
  return ctx;
};
