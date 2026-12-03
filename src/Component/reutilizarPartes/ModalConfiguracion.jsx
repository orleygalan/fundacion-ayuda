import { useState } from "react";
import { Building2, FileText, Settings, ShieldCheck } from "lucide-react";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import EnlaceLegal from "./EnlaceLegal";
import EditorDatos from "./EditorDatos";
import EditorContenido from "./EditorContenido";
import InterruptorTema from "./InterruptorTema";
import InterruptorAvisos from "./InterruptorAvisos";
import Administradores from "./Administradores";

function General() {
    const { user, esAdmin } = useSesion();
    const nombre = user.displayName || user.email || "Mi cuenta";

    return (
        <>
            <h3>Cuenta</h3>
            <div className="config-cuenta">
                <img src={user.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                <div>
                    <strong>{nombre}</strong>
                    {user.email && <span>{user.email}</span>}
                </div>
                <small>{esAdmin ? "Administrador" : "Miembro"}</small>
            </div>

            <h3>Apariencia</h3>
            <InterruptorTema />

            <h3>Notificaciones</h3>
            <InterruptorAvisos />
            <h3>Legal</h3>
            <div className="config-legal">
                <EnlaceLegal tipo="terminos">Términos y condiciones</EnlaceLegal>
                <EnlaceLegal tipo="privacidad">Política de privacidad</EnlaceLegal>
            </div>
        </>
    );
}

const SECCIONES = [
    { id: "general", etiqueta: "General", nota: "Tu cuenta, la apariencia y las notificaciones.", icono: Settings, Contenido: General },
    { id: "datos", etiqueta: "Datos", nota: "Correo, teléfonos, NIT y fundadores.", icono: Building2, Contenido: EditorDatos, soloAdmin: true },
    { id: "contenido", etiqueta: "Contenido", nota: "Los textos de la portada y de Información.", icono: FileText, Contenido: EditorContenido, soloAdmin: true },
    { id: "administradores", etiqueta: "Administradores", corta: "Equipo", nota: "Quiénes pueden publicar y editar.", icono: ShieldCheck, Contenido: Administradores, soloAdmin: true },
];

export default function ModalConfiguracion({ onCerrar }) {
    const { esAdmin } = useSesion();
    const [activa, setActiva] = useState("general");
    const secciones = SECCIONES.filter((s) => !s.soloAdmin || esAdmin);
    const seccion = secciones.find((s) => s.id === activa) || secciones[0];
    const { Contenido } = seccion;

    return (
        <Modal titulo="Configuración" onCerrar={onCerrar} className="configuracion">
            <aside className="config-menu">
                <p>Configuración</p>
                <nav aria-label="Secciones de configuración">
                    {secciones.map(({ id, etiqueta, corta, icono: Icono }) => (
                        <button type="button" key={id} aria-current={id === seccion.id ? "page" : undefined} onClick={() => setActiva(id)}>
                            <Icono size={18} strokeWidth={1.75} aria-hidden="true" />
                            <span className="config-nombre">{etiqueta}</span>
                            {/* En el celular no cabe el nombre largo. */}
                            <span className="config-corto" aria-hidden="true">{corta || etiqueta}</span>
                        </button>
                    ))}
                </nav>
            </aside>
            {/* La clave hace que cada sección empiece arriba. */}
            <div className="config-panel" key={seccion.id}>
                <header className="config-titulo">
                    <h2>{seccion.etiqueta}</h2>
                    <p>{seccion.nota}</p>
                </header>
                <div className="config-contenido">
                    <Contenido />
                </div>
            </div>
        </Modal>
    );
}
