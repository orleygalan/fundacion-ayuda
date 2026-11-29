import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { eliminarHistoria } from "../hooks/contenido";
import { haceCuanto } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import MenuOpciones from "./MenuOpciones";
import Confirmar from "./Confirmar";
import EditorHistoria from "./EditorHistoria";
import { esVideo } from "./esVideo";

const SEGUNDOS_IMAGEN = 6;

export default function VisorHistorias({ grupos, inicial, onVista, onCerrar }) {
    const { esAdmin } = useSesion();
    const [actual, setActual] = useState(inicial);
    const [pausado, setPausado] = useState(false);
    const [silencio, setSilencio] = useState(true);
    const [duracion, setDuracion] = useState(SEGUNDOS_IMAGEN);
    const [editando, setEditando] = useState(false);
    const [borrando, setBorrando] = useState(false);
    const video = useRef(null);

    const g = grupos.findIndex((grupo) => grupo.uid === actual.uid);
    const grupo = grupos[g];
    const i = grupo ? Math.max(0, grupo.historias.findIndex((h) => h.id === actual.id)) : 0;
    const historia = grupo?.historias[i];
    const id = historia?.id;
    const detenido = pausado || editando || borrando;

    const ir = useCallback((paso) => {
        if (!grupo) return;
        let destino = grupo.historias[i + paso];
        let autor = grupo;
        if (!destino) {
            autor = grupos[g + paso];
            destino = autor && (paso > 0 ? autor.historias[0] : autor.historias.at(-1));
        }
        if (destino) setActual({ uid: autor.uid, id: destino.id });
        else if (paso > 0) onCerrar();
    }, [grupo, grupos, g, i, onCerrar]);

    // Si la historia abierta vence o se elimina, se sigue con la que quede.
    useEffect(() => {
        if (!grupo) {
            if (grupos[0]) setActual({ uid: grupos[0].uid, id: grupos[0].historias[0].id });
            else onCerrar();
        } else if (id !== actual.id) {
            setActual({ uid: grupo.uid, id });
        }
    }, [grupo, grupos, id, actual.id, onCerrar]);

    useEffect(() => {
        if (id) onVista(id);
        setDuracion(SEGUNDOS_IMAGEN);
    }, [id, onVista]);

    useEffect(() => {
        if (!video.current) return;
        if (detenido) video.current.pause();
        else video.current.play().catch(() => setPausado(true));
    }, [detenido, id]);

    useEffect(() => {
        const alPresionar = (e) => {
            if (editando || borrando) return;
            if (e.key === "ArrowLeft") ir(-1);
            if (e.key === "ArrowRight") ir(1);
        };
        window.addEventListener("keydown", alPresionar);
        return () => window.removeEventListener("keydown", alPresionar);
    }, [ir, editando, borrando]);

    if (!historia) return null;
    const hayAnterior = i > 0 || g > 0;
    const conVideo = historia.url && esVideo(historia);

    return (
        <>
            <Modal titulo="Historias" onCerrar={onCerrar} className="visor-historias">
                <div className="barras" aria-hidden="true">
                    {grupo.historias.map((h, n) => (
                        <span key={h.id}>
                            <i
                                className={n < i ? "llena" : n === i ? "avanzando" : ""}
                                style={n === i ? { animationDuration: `${duracion}s`, animationPlayState: detenido ? "paused" : "running" } : undefined}
                                onAnimationEnd={n === i ? () => ir(1) : undefined}
                            />
                        </span>
                    ))}
                </div>
                <header>
                    <img src={historia.autorFoto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                    <div>
                        <strong>{historia.autorNombre}</strong>
                        <span>{haceCuanto(historia.creada)}</span>
                    </div>
                    {conVideo && (
                        <button type="button" className="boton-panel" onClick={() => setSilencio((v) => !v)} aria-label={silencio ? "Activar sonido" : "Silenciar"}>
                            {silencio ? <VolumeX size={20} /> : <Volume2 size={20} />}
                        </button>
                    )}
                    <button type="button" className="boton-panel" onClick={() => setPausado((v) => !v)} aria-label={pausado ? "Reanudar" : "Pausar"}>
                        {pausado ? <Play size={20} /> : <Pause size={20} />}
                    </button>
                    {esAdmin && <MenuOpciones etiqueta="Opciones de la historia" onEditar={() => setEditando(true)} onEliminar={() => setBorrando(true)} />}
                </header>
                <div className="historia-escena" style={historia.url ? undefined : { background: historia.fondo }}>
                    {conVideo && (
                        <video
                            ref={video}
                            key={historia.id}
                            src={historia.url}
                            muted={silencio}
                            playsInline
                            onLoadedMetadata={(e) => { if (Number.isFinite(e.target.duration)) setDuracion(Math.min(60, e.target.duration)); }}
                        />
                    )}
                    {historia.url && !conVideo && <img src={historia.url} alt={historia.texto || "Historia"} />}
                    {historia.texto && <p className={historia.url ? "historia-pie" : "historia-frase"}>{historia.texto}</p>}
                    {hayAnterior && (
                        <button type="button" className="historia-paso anterior" onClick={() => ir(-1)} aria-label="Historia anterior">
                            <ChevronLeft size={24} />
                        </button>
                    )}
                    <button type="button" className="historia-paso siguiente" onClick={() => ir(1)} aria-label="Historia siguiente">
                        <ChevronRight size={24} />
                    </button>
                </div>
            </Modal>
            {editando && <EditorHistoria historia={historia} onCerrar={() => setEditando(false)} />}
            {borrando && (
                <Confirmar
                    titulo="Eliminar historia"
                    mensaje="La historia se borra para todos y no se puede recuperar."
                    accion={() => eliminarHistoria(historia)}
                    onCerrar={() => setBorrando(false)}
                />
            )}
        </>
    );
}
