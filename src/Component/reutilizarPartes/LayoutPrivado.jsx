import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import MenuBrowserRouter from "../Routes/MenuBrowserRouter";
import Marca from "./Marca";
import { useRegistrarUsuario } from "../hooks/usuarios";
import AvisosEmergentes from "./AvisosEmergentes";
import { MenuContext } from "../hooks/useMenu";

const CLAVE = "menu-plegado";

const leerPreferencia = () => {
    try {
        return localStorage.getItem(CLAVE) === "si";
    } catch {
        return false;
    }
};

export default function LayoutPrivado() {
    const [plegado, setPlegado] = useState(leerPreferencia);
    const [abierto, setAbierto] = useState(false);
    const { pathname } = useLocation();
    useRegistrarUsuario();

    useEffect(() => setAbierto(false), [pathname]);

    useEffect(() => {
        try {
            localStorage.setItem(CLAVE, plegado ? "si" : "no");
        } catch {
            // Sin almacenamiento la preferencia solo dura esta visita.
        }
    }, [plegado]);

    useEffect(() => {
        const alPresionar = (e) => { if (e.key === "Escape") setAbierto(false); };
        window.addEventListener("keydown", alPresionar);
        return () => window.removeEventListener("keydown", alPresionar);
    }, []);

    const clases = ["app", plegado && "plegado", abierto && "menu-abierto"].filter(Boolean).join(" ");

    return (
        <div className={clases}>
            <MenuBrowserRouter plegado={plegado} onPlegar={() => setPlegado((v) => !v)} onCerrar={() => setAbierto(false)} />
            {abierto && <button type="button" className="velo" onClick={() => setAbierto(false)} aria-label="Cerrar menú" />}
            <div className="lienzo">
                <header className="barra-movil">
                    <Marca />
                </header>
                <main>
                    <MenuContext.Provider value={{ abierto, abrir: () => setAbierto(true) }}>
                        <Outlet />
                    </MenuContext.Provider>
                </main>
            </div>
            <AvisosEmergentes />
            {/* En pantallas pequeñas el menú se abre desde la esquina inferior izquierda, al alcance del pulgar. */}
            <button type="button" className="menu-flotante" onClick={() => setAbierto(true)} aria-expanded={abierto} aria-controls="menu-lateral" aria-label="Abrir menú">
                <Menu size={22} aria-hidden="true" />
            </button>
        </div>
    );
}
