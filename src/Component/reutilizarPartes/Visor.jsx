import { useEffect } from "react";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "./Modal";
import Medio from "./Medio";

export default function Visor({ publicaciones, indice, onCambiar, onCerrar }) {
    const total = publicaciones.length;
    const publicacion = publicaciones[indice];
    const anterior = (indice - 1 + total) % total;
    const siguiente = (indice + 1) % total;

    useEffect(() => {
        const alPresionar = (e) => {
            if (e.key === "ArrowLeft") onCambiar(anterior);
            if (e.key === "ArrowRight") onCambiar(siguiente);
        };
        window.addEventListener("keydown", alPresionar);
        return () => window.removeEventListener("keydown", alPresionar);
    }, [anterior, siguiente, onCambiar]);

    if (!publicacion) return null;

    return (
        <Modal titulo="Vista ampliada" onCerrar={onCerrar} className="visor">
            <Medio publicacion={publicacion} />
            {publicacion.metadatoComment && <p className="visor-texto">{publicacion.metadatoComment}</p>}
            {total > 1 && (
                <div className="visor-controles">
                    <button type="button" className="boton-icono" onClick={() => onCambiar(anterior)} aria-label="Anterior">
                        <FontAwesomeIcon icon={faChevronLeft} />
                    </button>
                    <span>{indice + 1} de {total}</span>
                    <button type="button" className="boton-icono" onClick={() => onCambiar(siguiente)} aria-label="Siguiente">
                        <FontAwesomeIcon icon={faChevronRight} />
                    </button>
                </div>
            )}
        </Modal>
    );
}
