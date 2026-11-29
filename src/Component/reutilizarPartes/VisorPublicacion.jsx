import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { NOMBRE } from "../confgSDK/marca";
import { haceCuanto } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import Medio from "./Medio";
import Compartir from "./Compartir";
import QuienesGustan from "./QuienesGustan";
import Comentarios, { Cifras } from "./Comentarios";
import { useCompartidos, useComentarios } from "../hooks/interacciones";

// Una sola publicación ampliada, como en Facebook: la foto a la izquierda
// y la publicación (texto, Me gusta, comentarios y compartir) a la derecha.
export default function VisorPublicacion({ publicacion, likes, onCerrar }) {
    const { user } = useSesion();
    const gusta = likes.gusta(publicacion);
    const { comentarios, error } = useComentarios(publicacion.id);
    const [enfocar, setEnfocar] = useState(0);
    const total = comentarios?.length || 0;
    const compartidos = useCompartidos(publicacion.id);

    return (
        <Modal titulo="Publicación" onCerrar={onCerrar} className="visor-publicacion">
            <div className="visor-foto">
                <Medio publicacion={publicacion} />
            </div>
            <aside className="visor-info">
                <header>
                    <img src="/logo.svg" alt="" width="40" height="40" />
                    <div>
                        <strong>{NOMBRE}</strong>
                        <span>{haceCuanto(publicacion.timestamp)}</span>
                    </div>
                </header>
                {publicacion.metadatoComment && <p className="visor-info-texto">{publicacion.metadatoComment}</p>}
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
                <Comentarios publicacionId={publicacion.id} comentarios={comentarios} error={error} enfocar={enfocar} />
            </aside>
        </Modal>
    );
}
