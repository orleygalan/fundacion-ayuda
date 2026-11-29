import { useRef, useState } from "react";
import { Search, X } from "lucide-react";
import EnBarra from "./EnBarra";

// En pantallas anchas va siempre abierto; en celular se despliega desde la lupa.
export default function BuscadorBarra({ valor, onCambiar, texto }) {
    const [abierto, setAbierto] = useState(false);
    const campo = useRef(null);
    const desplegado = abierto || valor !== "";

    const abrir = () => {
        setAbierto(true);
        // El campo se enfoca cuando ya es visible.
        requestAnimationFrame(() => campo.current?.focus());
    };

    const cerrar = () => {
        onCambiar("");
        setAbierto(false);
    };

    return (
        <EnBarra>
            <button type="button" className={desplegado ? "boton-panel lupa oculta" : "boton-panel lupa"} onClick={abrir} aria-label={texto}>
                <Search size={20} aria-hidden="true" />
            </button>
            <label className={desplegado ? "buscador-barra abierto" : "buscador-barra"}>
                <Search size={18} aria-hidden="true" />
                <input
                    ref={campo}
                    type="search"
                    value={valor}
                    onChange={(e) => onCambiar(e.target.value)}
                    onBlur={() => { if (valor === "") setAbierto(false); }}
                    onKeyDown={(e) => { if (e.key === "Escape") cerrar(); }}
                    placeholder={texto}
                    aria-label={texto}
                />
            </label>
            {desplegado && (
                <button type="button" className="boton-panel cerrar-busqueda" onMouseDown={(e) => e.preventDefault()} onClick={cerrar} aria-label="Cerrar búsqueda">
                    <X size={20} aria-hidden="true" />
                </button>
            )}
        </EnBarra>
    );
}
