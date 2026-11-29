import { useEffect, useRef, useState } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

// Menú "…" con las acciones de administrador.
export default function MenuOpciones({ etiqueta, onEditar, onEliminar }) {
    const [abierto, setAbierto] = useState(false);
    const caja = useRef(null);

    useEffect(() => {
        if (!abierto) return undefined;
        const cerrarSiEsFuera = (e) => { if (!caja.current.contains(e.target)) setAbierto(false); };
        const cerrarConEscape = (e) => { if (e.key === "Escape") setAbierto(false); };
        document.addEventListener("pointerdown", cerrarSiEsFuera);
        document.addEventListener("keydown", cerrarConEscape);
        return () => {
            document.removeEventListener("pointerdown", cerrarSiEsFuera);
            document.removeEventListener("keydown", cerrarConEscape);
        };
    }, [abierto]);

    const elegir = (accion) => () => {
        setAbierto(false);
        accion();
    };

    return (
        <div className="opciones-menu" ref={caja}>
            <button type="button" className="boton-panel" aria-expanded={abierto} aria-label={etiqueta} onClick={() => setAbierto((v) => !v)}>
                <Ellipsis size={20} aria-hidden="true" />
            </button>
            {abierto && (
                <div className="opciones-lista">
                    <button type="button" onClick={elegir(onEditar)}><Pencil size={16} aria-hidden="true" /> Editar</button>
                    <button type="button" className="peligro" onClick={elegir(onEliminar)}><Trash2 size={16} aria-hidden="true" /> Eliminar</button>
                </div>
            )}
        </div>
    );
}
