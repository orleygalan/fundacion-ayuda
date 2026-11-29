import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { ArrowLeft, SendHorizontal } from "lucide-react";
import { db } from "../confgSDK/SDK";
import { useBarraInicio } from "../hooks/useBarra";
import { EsqueletoMensajes } from "./Esqueletos";

// Mensajes en vivo. "ruta" es la colección; en grupos se firma cada mensaje.
export default function Conversacion({ ruta, userId, autor, encabezado, acciones, onSalir, onEnviado }) {
    const [mensajes, setMensajes] = useState(null);
    const [texto, setTexto] = useState("");
    const [error, setError] = useState(null);
    const lista = useRef(null);
    const inicio = useBarraInicio();

    useEffect(() => onSnapshot(
        query(collection(db, ...ruta.split("/")), orderBy("timestamp", "asc")),
        (snapshot) => setMensajes(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (e) => {
            console.error("Error al obtener los mensajes:", e);
            setError("No se pudieron cargar los mensajes.");
        },
    ), [ruta]);

    useEffect(() => {
        lista.current.scrollTop = lista.current.scrollHeight;
    }, [mensajes]);

    const enviar = async (e) => {
        e.preventDefault();
        const contenido = texto.trim();
        if (!contenido) return;
        setTexto("");
        setError(null);
        try {
            const mensaje = autor
                ? { contenido, autorUid: userId, autorNombre: autor.nombre, timestamp: serverTimestamp() }
                : { contenido, remitente: userId, timestamp: serverTimestamp() };
            await addDoc(collection(db, ...ruta.split("/")), mensaje);
            onEnviado?.(contenido);
        } catch (err) {
            console.error("Error al enviar el mensaje:", err);
            setTexto((actual) => actual || contenido);
            setError("El mensaje no se envió. Intenta de nuevo.");
        }
    };

    // En pantallas pequeñas la flecha va en la barra superior de la sección (a la izquierda
    // del título); si no hay barra, se queda en el encabezado de la conversación.
    const volver = (
        <button type="button" className="boton-panel volver" onClick={onSalir} aria-label="Volver a la lista" title="Volver a la lista">
            <ArrowLeft size={22} aria-hidden="true" />
        </button>
    );

    return (
        <section className="conversacion">
            {inicio && createPortal(volver, inicio)}
            <header>
                {!inicio && volver}
                {encabezado}
                {acciones}
            </header>
            <div className="mensajes" ref={lista} aria-live="polite">
                {!mensajes && !error && <EsqueletoMensajes />}
                {mensajes?.length === 0 && <p className="mensajes-vacio">Escribe el primer mensaje.</p>}
                {mensajes?.map((m) => {
                    const propio = (m.autorUid || m.remitente) === userId;
                    return (
                        <p key={m.id} className={propio ? "burbuja propia" : "burbuja"}>
                            {autor && !propio && <strong>{m.autorNombre}</strong>}
                            {m.contenido}
                        </p>
                    );
                })}
            </div>
            {error && <p className="mensaje-error" role="alert">{error}</p>}
            <form onSubmit={enviar}>
                <input className="campo" value={texto} maxLength="2000" onChange={(e) => setTexto(e.target.value)} placeholder="Escribe un mensaje..." aria-label="Mensaje" />
                <button type="submit" className="boton" disabled={!texto.trim()} aria-label="Enviar">
                    <SendHorizontal size={20} aria-hidden="true" />
                </button>
            </form>
        </section>
    );
}
