import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import RutaPrivada from "./components/RutaPrivada";
import { AuthProvider } from "./context/AuthContext";
import Home from "./pages/User/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ConfirmarReserva from "./pages/User/ConfirmarReserva";
import Perfil from "./pages/User/Perfil";

import LoginAdmin from "./pages/Auth/LoginAdmin";
import AdminLayout from "./components/Admin/AdminLayout";
import Dashboard from "./pages/Admin/Dashboard";
import Reservas from "./pages/Admin/Reservas";
import Usuarios from "./pages/Admin/Usuarios";
import Turnos from "./pages/Admin/Turnos";
import Ayuda from "./pages/Admin/Ayuda";
import PerfilAdmin from "./pages/Admin/Perfil";
import Estadisticas from "./pages/Admin/Estadisticas";

import PagoSuccess from "./pages/User/PagoSuccess";
import PagoFailure from "./pages/User/PagoFailure";
import PagoPending from "./pages/User/PagoPending";
import NotFound from "./pages/NotFound";

// Todas las pantallas del panel pasan por la misma guarda (admin o developer)
const Admin = ({ children }) => (
  <RutaPrivada roles={["admin", "developer"]} loginPath="/admin/login">
    <AdminLayout>{children}</AdminLayout>
  </RutaPrivada>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Página principal */}
          <Route path="/" element={<Home />} />

          {/* Login */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Confirmación de turno */}
          <Route
            path="/reservar/:id"
            element={<RutaPrivada><ConfirmarReserva /></RutaPrivada>}
          />

          {/* Perfil de usuario */}
          <Route path="/perfil" element={<RutaPrivada><Perfil /></RutaPrivada>} />

           {/* Login Admin */}
          <Route path="/admin/login" element={<LoginAdmin />} />

          {/* Panel Admin */}
          <Route path="/admin" element={<Admin><Dashboard /></Admin>} />
          <Route path="/admin/dashboard" element={<Admin><Dashboard /></Admin>} />
          <Route path="/admin/reservas" element={<Admin><Reservas /></Admin>} />
          <Route path="/admin/usuarios" element={<Admin><Usuarios /></Admin>} />
          <Route path="/admin/turnos" element={<Admin><Turnos /></Admin>} />
          <Route path="/admin/ayuda" element={<Admin><Ayuda /></Admin>} />
          <Route path="/admin/perfil" element={<Admin><PerfilAdmin /></Admin>} />
          <Route path="/admin/estadisticas" element={<Admin><Estadisticas /></Admin>} />


          <Route path="/pago/success" element={<PagoSuccess />} />
          <Route path="/pago/failure" element={<PagoFailure />} />
          <Route path="/pago/pending" element={<PagoPending />} />

          <Route path="*" element={<NotFound />} />

        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
