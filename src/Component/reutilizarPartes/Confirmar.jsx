import { useState } from "react";
import { mensajeDeError } from "../hooks/tiempo";
import Modal from "./Modal";

export default function Confirmar({ titulo, mensaje, accion, onCerrar, textoAccion = "Eliminar", peligro = true }) {
    const [trabajando, setTrabajando] = useState(false);
    const [error, setError] = useState(null);

    const confirmar = async () => {
        setTrabajando(true);
        setError(null);
        try {
            await accion();
            onCerrar();
        } catch (e) {
            console.error(e);
            setError(mensajeDeError(e));
            setTrabajando(false);
        }
    };

    return (
        <Modal titulo={titulo} onCerrar={() => { if (!trabajando) onCerrar(); }} className="confirmar">
            <h2>{titulo}</h2>
            <p>{mensaje}</p>
            {error && <p className="mensaje-error" role="alert">{error}</p>}
            <div className="acciones">
                <button type="button" className="boton boton-claro" onClick={onCerrar} disabled={trabajando}>Cancelar</button>
                <button type="button" className={peligro ? "boton boton-peligro" : "boton"} onClick={confirmar} disabled={trabajando}>{textoAccion}</button>
            </div>
        </Modal>
    );
}
