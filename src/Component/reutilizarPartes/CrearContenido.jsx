import { useState } from "react";
import { CircleFadingPlus, Images, Megaphone } from "lucide-react";
import { useSesion } from "../hooks/useSesion";
import EditorPublicacion from "./EditorPublicacion";
import EditorHistoria from "./EditorHistoria";
import AnuncioAdmin from "./anunciosPublicidad";

// Caja para publicar, visible solo para administradores.
export default function CrearContenido() {
    const { user, esAdmin } = useSesion();
    const [abierto, setAbierto] = useState(null);
    const nombre = user.displayName?.trim().split(/\s+/)[0];
    const cerrar = () => setAbierto(null);

    if (!esAdmin) return null;

    return (
        <section className="crear-contenido" aria-label="Crear contenido">
            <div className="crear-fila">
                <img src={user.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                <button type="button" onClick={() => setAbierto("texto")}>
                    ¿Qué quieres compartir{nombre ? `, ${nombre}` : ""}?
                </button>
            </div>
            <div className="crear-opciones">
                <button type="button" onClick={() => setAbierto("archivo")}>
                    <Images size={20} aria-hidden="true" className="verde" /> Foto o video
                </button>
                <button type="button" onClick={() => setAbierto("anuncio")}>
                    <Megaphone size={20} aria-hidden="true" className="rojo" /> Anuncio
                </button>
                <button type="button" onClick={() => setAbierto("historia")}>
                    <CircleFadingPlus size={20} aria-hidden="true" className="azul" /> Historia
                </button>
            </div>
            {(abierto === "texto" || abierto === "archivo") && <EditorPublicacion pedirArchivo={abierto === "archivo"} onCerrar={cerrar} />}
            {abierto === "anuncio" && <AnuncioAdmin onCerrar={cerrar} />}
            {abierto === "historia" && <EditorHistoria onCerrar={cerrar} />}
        </section>
    );
}
