import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Pagina from "../../components/Pagina";
import GoogleLoginButton from "../../components/Auth/GoogleLoginButton";
import Fondo from "../../assets/web/turnos.webp";
import FondoMovil from "../../assets/web/turnos-movil.webp";

export default function LoginAdmin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  // Misma validacion de rol para ambos flujos: solo admin/developer entran,
  // el resto queda con la cuenta creada/vinculada pero sin acceso al panel.
  const validarYEntrar = (token, user) => {
    if (token && (user.role === "admin" || user.role === "developer")) {
      login(token, user);
      localStorage.setItem("userName", user.name);
      navigate("/admin/dashboard");
    } else {
      setError("No tienes permisos de administrador para acceder aquí.");
    }
  };

  const handleGoogleSuccess = (user, token) => {
    setError(null);
    validarYEntrar(token, user);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null); // Limpiamos errores anteriores

    try {
      const response = await api.post("/login", { email, password });

      const { token, user } = response.data;
      validarYEntrar(token, user);
    } catch (err) {
      console.error(err);
      // Diferenciamos si es un error de datos (401) o de servidor
      if (err.response && err.response.status === 401) {
        setError("Correo o contraseña incorrectos.");
      } else {
        setError("Error en el servidor. Intente más tarde.");
      }
    }
  };

  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil}>
      <h1>Ingreso administrador</h1>

      <GoogleLoginButton onSuccess={handleGoogleSuccess} onError={setError} />

      <div className="pg-divisor">o con tu email</div>

      <form className="pg-form" onSubmit={handleLogin}>
        <label className="hm-campo">
          Correo electrónico
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="hm-campo">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="hm-btn hm-btn--primary hm-btn--ancho">Ingresar</button>
      </form>
      {error && <p className="pg-aviso pg-aviso--error" role="alert">{error}</p>}
    </Pagina>
  );
}
