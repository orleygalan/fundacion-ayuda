import { Link, Outlet, useLocation } from "react-router-dom";
import Marca from "./Marca";
import PiePagina from "./PiePagina";

const SECCIONES = [
    ["Nosotros", "nosotros"],
    ["Principios", "principios"],
    ["Objetivos", "objetivos"],
    ["Contacto", "contacto"],
];

export default function LayoutPublico() {
    const enInicio = useLocation().pathname === "/";

    return (
        <div className="publico">
            <header className="topbar">
                <Marca />
                {enInicio && (
                    <nav className="topbar-secciones" aria-label="Secciones del inicio">
                        {SECCIONES.map(([nombre, id]) => <a key={id} href={`#${id}`}>{nombre}</a>)}
                    </nav>
                )}
                <div className="topbar-acciones">
                    {/* En pantallas muy angostas se usa el texto corto. */}
                    <Link to="/acceso" className="boton boton-claro-oscuro boton-chico" aria-label="Iniciar sesión">
                        <span className="texto-largo">Iniciar sesión</span><span className="texto-corto" aria-hidden="true">Entrar</span>
                    </Link>
                    <Link to="/registro" className="boton boton-lima boton-chico">Registrarse</Link>
                </div>
            </header>
            <main><Outlet /></main>
            <PiePagina />
        </div>
    );
}
