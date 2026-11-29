import { useState } from "react";
import { guardarTema, leerTema } from "../hooks/tema";

export default function InterruptorTema() {
    const [oscuro, setOscuro] = useState(() => leerTema() === "oscuro");

    const cambiar = () => {
        guardarTema(oscuro ? "claro" : "oscuro");
        setOscuro(!oscuro);
    };

    return (
        <div className="modo">
            <div>
                <strong>{oscuro ? "Modo oscuro" : "Modo claro"}</strong>
                <span>{oscuro ? "Descansa la vista." : "Fondo luminoso."}</span>
            </div>
            <button type="button" role="switch" aria-checked={oscuro} aria-label="Modo oscuro" className="interruptor-tema" onClick={cambiar}>
                {/* El sol se desliza y se convierte en luna; las nubes dan paso a las estrellas. */}
                <span className="estrellas" aria-hidden="true"><i /><i /><i /><i /></span>
                <span className="nubes" aria-hidden="true"><i /><i /></span>
                <span className="astro" aria-hidden="true"><i /><i /><i /></span>
            </button>
        </div>
    );
}
