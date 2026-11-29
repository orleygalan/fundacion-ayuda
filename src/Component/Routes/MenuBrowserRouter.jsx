import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
    Ellipsis, FileText, HandHeart, House, Images, LogOut, Megaphone, MessagesSquare,
    PanelLeftClose, PanelLeftOpen, Phone, Settings, Users, X,
} from "lucide-react";
import ModalConfiguracion from "../reutilizarPartes/ModalConfiguracion";
import { auth } from "../confgSDK/SDK";
import { MOSTRAR_DONACION } from "../confgSDK/marca";
import { useSesion } from "../hooks/useSesion";
import Marca from "../reutilizarPartes/Marca";
import Modal from "../reutilizarPartes/Modal";

const SECCIONES = [
    {
        titulo: "General",
        enlaces: [{ nombre: "Inicio", ruta: "/", icono: House }],
    },
    {
        titulo: "Comunidad",
        enlaces: [
            { nombre: "Anuncios", ruta: "/anuncioBiblicos", icono: Megaphone },
            { nombre: "Galería", ruta: "/galeria", icono: Images },
            { nombre: "Chat", ruta: "/chat", icono: MessagesSquare },
            { nombre: "Grupos", ruta: "/grupos", icono: Users },
        ],
    },
    {
        titulo: "Participa",
        enlaces: [
            { nombre: "Currículum", ruta: "/curriculum", icono: FileText },
            { nombre: "Donación", ruta: "/Donacion", icono: HandHeart, oculto: !MOSTRAR_DONACION },
        ],
    },
    {
        titulo: "Ministerio",
        enlaces: [
            { nombre: "Información", ruta: "/informacioFundacion", icono: Phone },
        ],
    },
];

function Cuenta({ plegado }) {
    const { user, esAdmin } = useSesion();
    const navegar = useNavigate();
    const [menu, setMenu] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const [configurando, setConfigurando] = useState(false);
    const caja = useRef(null);
    const nombre = user.displayName || user.email || "Mi cuenta";
    const rol = esAdmin ? "Administrador" : "Miembro";

    useEffect(() => {
        if (!menu) return undefined;
        const cerrarSiEsFuera = (e) => { if (!caja.current.contains(e.target)) setMenu(false); };
        const cerrarConEscape = (e) => { if (e.key === "Escape") setMenu(false); };
        document.addEventListener("pointerdown", cerrarSiEsFuera);
        document.addEventListener("keydown", cerrarConEscape);
        return () => {
            document.removeEventListener("pointerdown", cerrarSiEsFuera);
            document.removeEventListener("keydown", cerrarConEscape);
        };
    }, [menu]);

    const cerrarSesion = async () => {
        try {
            await signOut(auth);
            navegar("/", { replace: true });
        } catch (error) {
            console.error("Error al cerrar sesión", error);
        }
    };

    return (
        <div className="cuenta" ref={caja} title={plegado ? `${nombre} · ${rol}` : undefined}>
            {user.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />}
            <div className="cuenta-datos">
                <span>{nombre}</span>
                <span>{rol}</span>
            </div>
            <button type="button" className="boton-panel" aria-expanded={menu} aria-label="Opciones de la cuenta" onClick={() => setMenu((v) => !v)}>
                <Ellipsis size={18} aria-hidden="true" />
            </button>
            {menu && (
                <div className="menu-cuenta">
                    <button type="button" onClick={() => { setMenu(false); setConfigurando(true); }}>
                        <Settings size={16} aria-hidden="true" /> Configuración
                    </button>
                    <button type="button" className="salir" onClick={() => { setMenu(false); setConfirmar(true); }}>
                        <LogOut size={16} aria-hidden="true" /> Cerrar sesión
                    </button>
                </div>
            )}
            {configurando && <ModalConfiguracion onCerrar={() => setConfigurando(false)} />}
            {confirmar && (
                <Modal titulo="Cerrar sesión" onCerrar={() => setConfirmar(false)} className="confirmar">
                    <h2>Cerrar sesión</h2>
                    <p>Vas a salir de tu cuenta. Lo que no hayas enviado se perderá.</p>
                    <div className="acciones">
                        <button type="button" className="boton boton-claro" onClick={() => setConfirmar(false)}>Cancelar</button>
                        <button type="button" className="boton" onClick={cerrarSesion}>Cerrar sesión</button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

export default function MenuBrowserRouter({ plegado, onPlegar, onCerrar }) {
    return (
        <aside id="menu-lateral" className="lateral">
            <div className="lateral-cabeza">
                <Marca />
                {/* Plegado, el logo es el botón que vuelve a desplegar el menú. */}
                <button type="button" className="boton-panel boton-logo" onClick={onPlegar} aria-label="Desplegar menú" title="Desplegar menú">
                    <img src="/logo.svg" alt="" width="34" height="34" />
                    <PanelLeftOpen size={20} aria-hidden="true" />
                </button>
                <button type="button" className="boton-panel solo-escritorio" onClick={onPlegar} aria-label="Plegar menú" title="Plegar menú">
                    <PanelLeftClose size={20} aria-hidden="true" />
                </button>
                <button type="button" className="boton-panel solo-movil" onClick={onCerrar} aria-label="Cerrar menú">
                    <X size={20} aria-hidden="true" />
                </button>
            </div>

            <nav className="navegacion" aria-label="Principal">
                {SECCIONES.map((seccion) => (
                    <div key={seccion.titulo} className="grupo">
                        <p className="grupo-titulo">{seccion.titulo}</p>
                        <ul>
                            {seccion.enlaces.filter((e) => !e.oculto).map(({ nombre, ruta, icono: Icono }) => (
                                <li key={ruta}>
                                    <NavLink to={ruta} end className="enlace" onClick={onCerrar} title={plegado ? nombre : undefined}>
                                        <Icono size={18} aria-hidden="true" />
                                        <span className="enlace-texto">{nombre}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <Cuenta plegado={plegado} />
        </aside>
    );
}
