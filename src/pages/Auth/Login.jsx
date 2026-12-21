import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Pagina from "../../components/Pagina";
import GoogleLoginButton from "../../components/Auth/GoogleLoginButton";
import Fondo from "../../assets/web/servicios.webp";
import FondoMovil from "../../assets/web/servicios-movil.webp";

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  // Comun para el login tradicional y el de Google: adonde ir despues de loguearse
  const irADestino = () => {
    const destino = location.state?.from || "/";
    const turno = location.state?.turno || null;

    if (turno) {
      navigate(`/reservar/${turno.id}`, { state: { turno } });
    } else {
      navigate(destino);
    }
  };

  const handleGoogleSuccess = (user, token) => {
    login(token, user);
    irADestino();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/login", { email, password });

      if (response.data.token) {
        login(response.data.token, response.data.user);
      }

      irADestino();
    } catch (err) {
      console.error("Error en login:", err);
      setError("Credenciales inválidas o error en el servidor");
    }
  };

  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil}>
      <h1>Iniciar sesión</h1>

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

      {/* El state lleva el turno elegido, para no perderlo al registrarse */}
      <p className="pg-link">
        ¿No tenés cuenta? <Link to="/register" state={location.state}>Registrate</Link>
      </p>
    </Pagina>
  );
};

export default Login;
