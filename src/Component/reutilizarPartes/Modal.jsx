import { useEffect, useRef } from "react";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function Modal({ titulo, onCerrar, children, className = "", style }) {
    const dialogo = useRef(null);

    // showModal() atrapa el foco y bloquea el resto de la página.
    useEffect(() => {
        const nodo = dialogo.current;
        if (!nodo.open) nodo.showModal();
        return () => nodo.close();
    }, []);

    return (
        <dialog
            ref={dialogo}
            className={`modal ${className}`}
            style={style}
            aria-label={titulo}
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onCerrar(); } }}
            onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onCerrar(); }}
            onClick={(e) => { if (e.target === dialogo.current) onCerrar(); }}
        >
            <div className="modal-cuerpo">
                <button type="button" className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
                    <FontAwesomeIcon icon={faXmark} />
                </button>
                {children}
            </div>
        </dialog>
    );
}
