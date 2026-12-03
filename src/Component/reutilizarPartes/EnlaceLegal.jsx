import { useState } from "react";
import ModalLegal from "./ModalLegal";

// Se ve como un enlace y abre el documento en una ventana de la aplicación.
export default function EnlaceLegal({ tipo, children }) {
    const [abierto, setAbierto] = useState(false);

    // preventDefault: dentro de una casilla, el toque no debe marcarla.
    const abrir = (e) => {
        e.preventDefault();
        setAbierto(true);
    };

    return (
        <>
            <button type="button" className="enlace-legal" onClick={abrir}>{children}</button>
            {abierto && <ModalLegal inicial={tipo} onCerrar={() => setAbierto(false)} />}
        </>
    );
}
