import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { NOMBRE } from "../confgSDK/marca";
import { useCompartidos, useComentarios } from "../hooks/interacciones";
import { haceCuanto } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import Medio from "./Medio";
import Compartir from "./Compartir";
import QuienesGustan from "./QuienesGustan";
import { Cifras, EscribirComentario, ListaComentarios } from "./Comentarios";

// Como en Facebook: al tocar "Comentar" se abre la publicación con todos sus
// comentarios debajo y la caja para escribir fija abajo.
export default function ModalComentarios({ publicacion, likes, onCerrar }) {
    const { user } = useSesion();
    const { comentarios, error } = useComentarios(publicacion.id);
    // Empieza en 1 para que el cursor quede listo en la caja al abrir.
    const [enfocar, setEnfocar] = useState(1);
    const gusta = likes.gusta(publicacion);
    const total = comentarios?.length || 0;
    const compartidos = useCompartidos(publicacion.id);

    return (
        <Modal titulo={`Publicación de ${NOMBRE}`} onCerrar={onCerrar} className="modal-comentarios">
            <header className="modal-comentarios-cabeza">
                <h2>Publicación de {NOMBRE}</h2>
            </header>

            <div className="modal-comentarios-cuerpo">
                <article className="tarjeta-muro plana">
                    <header>
                        <img src="/logo.svg" alt="" width="42" height="42" />
                        <div>
                            <strong>{NOMBRE}</strong>
                            <span>{haceCuanto(publicacion.timestamp)}</span>
                        </div>
                    </header>
                    {publicacion.metadatoComment && (
                        <p className={publicacion.url ? "muro-texto" : "muro-texto grande"}>{publicacion.metadatoComment}</p>
                    )}
                    {publicacion.url && <div className="muro-medio"><Medio publicacion={publicacion} /></div>}
                    <div className="muro-resumen">
                        <QuienesGustan publicacion={publicacion} miUid={user.uid} />
                        <Cifras comentarios={total} compartidos={compartidos.total} />
                    </div>
                    <footer>
                        <button type="button" className={gusta ? "activo" : ""} aria-pressed={gusta} disabled={likes.ocupado(publicacion)} onClick={() => likes.alternar(publicacion)}>
                            <Heart size={18} aria-hidden="true" fill={gusta ? "currentColor" : "none"} /> Me gusta
                        </button>
                        <button type="button" onClick={() => setEnfocar((n) => n + 1)}>
                            <MessageCircle size={18} aria-hidden="true" /> Comentar
                        </button>
                        <Compartir texto={publicacion.metadatoComment} url={publicacion.url} alCompartir={compartidos.alCompartir} />
                    </footer>
                </article>

                <section className="comentarios" aria-label="Comentarios">
                    <ListaComentarios publicacionId={publicacion.id} comentarios={comentarios} error={error} />
                </section>
            </div>

            <div className="modal-comentarios-pie">
                <EscribirComentario publicacionId={publicacion.id} enfocar={enfocar} />
            </div>
        </Modal>
    );
}
