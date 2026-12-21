import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./styles/orden";
import ScrollToTop from "./components/ScrollToTop";
import RutaPrivada from "./components/RutaPrivada";
import { AuthProvider } from "./context/AuthContext";
import Home from "./pages/User/Home";
import Splash from "./components/Splash";

// La home va en el paquete principal; el resto se baja recien al entrar a cada pagina
const panel = (nombre) => lazy(() => import("./pages/Admin").then((m) => ({ default: m[nombre] })));

const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));
const ConfirmarReserva = lazy(() => import("./pages/User/ConfirmarReserva"));
const Perfil = lazy(() => import("./pages/User/Perfil"));
const LoginAdmin = lazy(() => import("./pages/Auth/LoginAdmin"));
const AdminLayout = panel("AdminLayout");
const Dashboard = panel("Dashboard");
const Reservas = panel("Reservas");
const Usuarios = panel("Usuarios");
const Turnos = panel("Turnos");
const Ayuda = panel("Ayuda");
const PerfilAdmin = panel("PerfilAdmin");
const Estadisticas = panel("Estadisticas");
const PagoSuccess = lazy(() => import("./pages/User/PagoSuccess"));
const PagoFailure = lazy(() => import("./pages/User/PagoFailure"));
const PagoPending = lazy(() => import("./pages/User/PagoPending"));
const NotFound = lazy(() => import("./pages/NotFound"));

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
        <Suspense fallback={<Splash />}>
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
        </Suspense>
      </AuthProvider>
    </Router>
  );
}

export default App;
