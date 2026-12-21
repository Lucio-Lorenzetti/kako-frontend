import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Pagina from "../../components/Pagina";
import GoogleLoginButton from "../../components/Auth/GoogleLoginButton";
import Fondo from "../../assets/web/hero.webp";
import FondoMovil from "../../assets/web/hero-movil.webp";

const Register = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // Inputs separados para nombre y apellido
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSuccess = (user, token) => {
    login(token, user);
    const turno = location.state?.turno;
    if (turno) {
      navigate(`/reservar/${turno.id}`, { state: { turno } });
    } else {
      navigate(location.state?.from || "/");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== passwordConfirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Concatenar nombre y apellido en el atributo 'name'
      const fullName = `${firstName.trim()} ${lastName.trim()}`;

      const response = await api.post("/register", {
        name: fullName,
        email,
        password,
        password_confirmation: passwordConfirm, // Laravel espera esto
      });

      console.log("Registro exitoso:", response.data);

      // Redirigir al login después del registro, sin perder el turno elegido
      navigate("/login", { state: location.state });
    } catch (err) {
      console.error("Error en registro:", err.response?.data || err.message);

      // Manejo más completo de errores de validación
      const errors = err.response?.data?.errors || {};
      setError(
        errors.name?.[0] ||
        errors.email?.[0] ||
        errors.password?.[0] ||
        "Error al registrar usuario. Verifica los datos."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pagina fondo={Fondo} fondoMovil={FondoMovil}>
      <h1>Registrarse</h1>

      <GoogleLoginButton onSuccess={handleGoogleSuccess} onError={setError} />

      <div className="pg-divisor">o con tu email</div>

      <form className="pg-form" onSubmit={handleRegister}>
        <label className="hm-campo">
          Nombre
          <input
            type="text"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </label>
        <label className="hm-campo">
          Apellido
          <input
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </label>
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <label className="hm-campo">
          Confirmar contraseña
          <input
            type="password"
            autoComplete="new-password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="hm-btn hm-btn--primary hm-btn--ancho" disabled={loading}>
          {loading ? "Registrando..." : "Registrarse"}
        </button>
      </form>
      {error && <p className="pg-aviso pg-aviso--error" role="alert">{error}</p>}

      <p className="pg-link">
        ¿Ya tenés cuenta? <Link to="/login" state={location.state}>Iniciá sesión</Link>
      </p>
    </Pagina>
  );
};

export default Register;
