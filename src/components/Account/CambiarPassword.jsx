import { useState } from "react";
import api from "../../api/api";

// Mismo formulario para admin y usuario comun: el endpoint /me/password
// no depende del rol, solo del token del usuario logueado.
export default function CambiarPassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError("La contraseña nueva debe tener al menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("La confirmación no coincide con la contraseña nueva.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.put("/me/password", {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });

      setSuccess(response.data.message || "Contraseña actualizada correctamente");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const data = err.response?.data;

      if (data?.error) {
        // Caso puntual: "La contraseña actual no es correcta"
        setError(data.error);
      } else if (data?.errors) {
        const primerError = Object.values(data.errors)[0][0];
        setError(primerError);
      } else if (data?.message) {
        setError(data.message);
      } else {
        setError("No se pudo actualizar la contraseña. Intentá de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="pg-form" onSubmit={handleSubmit}>
      <label className="hm-campo">
        Contraseña actual
        <input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </label>

      <label className="hm-campo">
        Contraseña nueva
        <input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          required
        />
      </label>

      <label className="hm-campo">
        Confirmar contraseña nueva
        <input
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={8}
          required
        />
      </label>

      {error && <p className="pg-aviso pg-aviso--error" role="alert">{error}</p>}
      {success && <p className="pg-aviso pg-aviso--ok" role="status">{success}</p>}

      <button type="submit" className="hm-btn hm-btn--primary hm-btn--ancho" disabled={loading}>
        {loading ? "Guardando..." : "Cambiar contraseña"}
      </button>
    </form>
  );
}
