import { useEffect, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { borrarComentario, comentar, MAXIMO_COMENTARIO, personasQueComentaron, textoComentarios, textoCompartidos, textoPersonas } from "../hooks/interacciones";
import { haceCuanto, mensajeDeError } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Confirmar from "./Confirmar";

// Cifras de la derecha: "3 comentarios · 2 compartidos". Con "onAbrir", los comentarios se pueden tocar.
export function Cifras({ comentarios, compartidos, onAbrir }) {
    if (!comentarios && !compartidos) return null;
    return (
        <span className="muro-cifras">
            {comentarios > 0 && (onAbrir
                ? <button type="button" onClick={onAbrir}>{textoComentarios(comentarios)}</button>
                : <span>{textoComentarios(comentarios)}</span>)}
            {compartidos > 0 && <span>{textoCompartidos(compartidos)}</span>}
        </span>
    );
}

// Burbuja de un comentario. Cada quien borra solo los suyos; un administrador, cualquiera.
function Comentario({ comentario, puedeBorrar, onBorrar }) {
    return (
        <li className="comentario">
            <img src={comentario.autorFoto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
            <div>
                <div className="comentario-burbuja">
                    <strong>{comentario.autorNombre}</strong>
                    <p>{comentario.texto}</p>
                </div>
                <div className="comentario-pie">
                    <span>{haceCuanto(comentario.fecha) || "Ahora"}</span>
                    {puedeBorrar && <button type="button" onClick={onBorrar}>Eliminar</button>}
                </div>
            </div>
        </li>
    );
}

// Caja para escribir. Enter envía y Shift + Enter hace un salto de línea.
export function EscribirComentario({ publicacionId, enfocar = 0 }) {
    const { user } = useSesion();
    const [texto, setTexto] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);
    const campo = useRef(null);

    // Se espera un cuadro: al abrir el modal, el diálogo toma el foco después de este efecto.
    useEffect(() => {
        if (!enfocar) return undefined;
        const cuadro = requestAnimationFrame(() => campo.current?.focus());
        return () => cancelAnimationFrame(cuadro);
    }, [enfocar]);

    const enviar = async (e) => {
        e?.preventDefault();
        const limpio = texto.trim();
        if (!limpio || enviando) return;
        setEnviando(true);
        setError(null);
        try {
            await comentar(publicacionId, user, limpio);
            setTexto("");
        } catch (err) {
            console.error("Error al comentar:", err);
            setError(mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <form className="comentar" onSubmit={enviar}>
            <img src={user.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
            <div className="comentar-caja">
                <textarea
                    ref={campo}
                    rows="1"
                    value={texto}
                    maxLength={MAXIMO_COMENTARIO}
                    onChange={(e) => setTexto(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) enviar(e); }}
                    placeholder="Escribe un comentario..."
                    aria-label="Escribe un comentario"
                />
                <button type="submit" disabled={!texto.trim() || enviando} aria-label="Enviar comentario" title="Enviar">
                    <SendHorizontal size={18} aria-hidden="true" />
                </button>
            </div>
            {error && <p className="mensaje-error" role="alert">{error}</p>}
        </form>
    );
}

// Solo la lista. Todos los usuarios ven los comentarios de todos.
export function ListaComentarios({ publicacionId, comentarios, error }) {
    const { user, esAdmin } = useSesion();
    const [borrando, setBorrando] = useState(null);

    return (
        <>
            {error && <p className="mensaje-error" role="alert">No se pudieron cargar los comentarios.</p>}
            {comentarios?.length === 0 && !error && <p className="comentarios-vacio">Todavía no hay comentarios. ¡Sé el primero en comentar!</p>}
            {comentarios?.length > 0 && (
                <p className="comentarios-quienes">
                    {textoComentarios(comentarios.length)} de {textoPersonas(personasQueComentaron(comentarios))}
                </p>
            )}
            {comentarios?.length > 0 && (
                <ul>
                    {comentarios.map((c) => (
                        <Comentario key={c.id} comentario={c} puedeBorrar={esAdmin || c.autorUid === user.uid} onBorrar={() => setBorrando(c)} />
                    ))}
                </ul>
            )}
            {borrando && (
                <Confirmar
                    titulo="Eliminar comentario"
                    mensaje="El comentario se borra para todos."
                    accion={() => borrarComentario(publicacionId, borrando.id)}
                    onCerrar={() => setBorrando(null)}
                />
            )}
        </>
    );
}

// Lista y caja juntas, para el panel del visor de fotos.
export default function Comentarios({ publicacionId, comentarios, error, enfocar = 0 }) {
    return (
        <section className="comentarios" aria-label="Comentarios">
            <ListaComentarios publicacionId={publicacionId} comentarios={comentarios} error={error} />
            <EscribirComentario publicacionId={publicacionId} enfocar={enfocar} />
        </section>
    );
}
