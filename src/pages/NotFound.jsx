import { Link } from "react-router-dom";
import Header from "../components/Auth/Header";
import CopyRight from "../components/Home/CopyRight";
import "../styles/Auth.css";

export default function NotFound() {
  return (
    <>
      <Header />
      <section className="auth-container">
        <div className="auth-card">
          <h1>No encontramos esta página</h1>
          <p>
            <Link to="/">Volver al inicio</Link>
          </p>
        </div>
      </section>
      <CopyRight />
    </>
  );
}
