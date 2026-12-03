import { useState } from "react";
import { FileText, ShieldCheck } from "lucide-react";
import { useDatos } from "../hooks/useDatos";
import Modal from "./Modal";
import { DOCUMENTOS, VIGENCIA } from "./documentosLegales";

const PESTANAS = [
    { id: "terminos", etiqueta: "Términos", icono: FileText },
    { id: "privacidad", etiqueta: "Privacidad", icono: ShieldCheck },
];

// Términos y política de privacidad sin salir de la pantalla en la que se está.
export default function ModalLegal({ inicial = "terminos", onCerrar }) {
    const [tipo, setTipo] = useState(inicial);
    const { correo, nit } = useDatos();
    const { titulo, Contenido } = DOCUMENTOS[tipo];

    return (
        <Modal titulo={titulo} onCerrar={onCerrar} className="modal-legal">
            <header className="modal-legal-cabeza">
                <h2>{titulo}</h2>
                <p>Última actualización: {VIGENCIA}</p>
                <div role="group" aria-label="Documento">
                    {PESTANAS.map(({ id, etiqueta, icono: Icono }) => (
                        <button type="button" key={id} aria-pressed={id === tipo} onClick={() => setTipo(id)}>
                            <Icono size={16} aria-hidden="true" /> {etiqueta}
                        </button>
                    ))}
                </div>
            </header>
            {/* La clave hace que cada documento empiece arriba. */}
            <div className="modal-legal-texto legal-documento" key={tipo} tabIndex={0}>
                <Contenido correo={correo} nit={nit} />
            </div>
            <footer className="modal-legal-pie">
                <button type="button" className="boton" onClick={onCerrar}>Cerrar</button>
            </footer>
        </Modal>
    );
}
