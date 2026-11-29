import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { NOMBRE } from "../confgSDK/marca";
import { eliminarPublicacion, milisegundos } from "../hooks/contenido";
import { eliminarCurriculo, useCurriculos } from "../hooks/curriculos";
import { useAnuncios } from "../hooks/useAnuncios";
import { borrarInteracciones, useCompartidos, useConteoComentarios } from "../hooks/interacciones";
import { haceCuanto } from "../hooks/tiempo";
import { useMeGusta } from "../hooks/useMeGusta";
import { usePublicaciones } from "../hooks/usePublicaciones";
import { useSesion } from "../hooks/useSesion";
import Medio from "./Medio";
import VisorPublicacion from "./VisorPublicacion";
import Compartir from "./Compartir";
import ModalComentarios from "./ModalComentarios";
import { Cifras } from "./Comentarios";
import QuienesGustan from "./QuienesGustan";
import MenuOpciones from "./MenuOpciones";
import Confirmar from "./Confirmar";
import EditorPublicacion from "./EditorPublicacion";
import EditorCurriculo from "./EditorCurriculo";
import AnuncioAdmin from "./anunciosPublicidad";
import { esVideo } from "./esVideo";
import { Aviso } from "./Estados";
import { EsqueletoMas, EsqueletoMuro } from "./Esqueletos";

const POR_PAGINA = 10;
// Todo ya está descargado: la pausa corta deja ver la carga, como en Facebook.
const PAUSA_CARGA = 450;

// Al final del muro: cuando la silueta entra en pantalla, se muestran más publicaciones.
// Se vuelve a crear en cada tanda (con "key") para revisar de nuevo si sigue a la vista.
function CargarMas({ onCargar }) {
    const marca = useRef(null);

    useEffect(() => {
        let espera = null;
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting || espera) return;
            espera = setTimeout(onCargar, PAUSA_CARGA);
        }, { rootMargin: "0px 0px 200px 0px" });
        observador.observe(marca.current);
        return () => { observador.disconnect(); clearTimeout(espera); };
    }, [onCargar]);

    return <div ref={marca}><EsqueletoMas /></div>;
}

// Marco común de todo lo que aparece en el muro.
function Tarjeta({ tipo, fecha, onEditar, onEliminar, children, pie }) {
    const { esAdmin } = useSesion();
    const cuando = haceCuanto(fecha);

    return (
        <article className="tarjeta-muro">
            <header>
                <img src="/logo.svg" alt="" width="42" height="42" />
                <div>
                    <strong>{NOMBRE}</strong>
                    <span>{[tipo, cuando].filter(Boolean).join(" · ")}</span>
                </div>
                {esAdmin && <MenuOpciones etiqueta={`Opciones: ${tipo || "publicación"}`} onEditar={onEditar} onEliminar={onEliminar} />}
            </header>
            {children}
            <footer>{pie}</footer>
        </article>
    );
}

function Publicacion({ publicacion, likes, onAmpliar, refresco, ...acciones }) {
    const { user } = useSesion();
    const gusta = likes.gusta(publicacion);
    const [comentando, setComentando] = useState(false);
    // Al cerrar el modal se vuelve a contar, por si alguien comentó.
    const [cerrados, setCerrados] = useState(0);
    const total = useConteoComentarios(publicacion.id, refresco + cerrados);
    const compartidos = useCompartidos(publicacion.id, refresco + cerrados);
    const cerrarComentarios = () => { setComentando(false); setCerrados((n) => n + 1); };

    // El modal va fuera de la tarjeta para que no herede sus estilos.
    return (
        <>
            <Tarjeta
                fecha={publicacion.timestamp}
                {...acciones}
                pie={(
                    <>
                        <button type="button" className={gusta ? "activo" : ""} aria-pressed={gusta} disabled={likes.ocupado(publicacion)} onClick={() => likes.alternar(publicacion)}>
                            <Heart size={18} aria-hidden="true" fill={gusta ? "currentColor" : "none"} /> Me gusta
                        </button>
                        <button type="button" onClick={() => setComentando(true)}>
                            <MessageCircle size={18} aria-hidden="true" /> Comentar
                        </button>
                        <Compartir texto={publicacion.metadatoComment} url={publicacion.url} alCompartir={compartidos.alCompartir} />
                    </>
                )}
            >
                {publicacion.metadatoComment && (
                    <p className={publicacion.url ? "muro-texto" : "muro-texto grande"}>{publicacion.metadatoComment}</p>
                )}
                {publicacion.url && (
                    // Los videos conservan sus controles; las fotos se amplían al tocarlas.
                    esVideo(publicacion) ? (
                        <div className="muro-medio"><Medio publicacion={publicacion} /></div>
                    ) : (
                        <button type="button" className="muro-medio" onClick={onAmpliar} aria-label="Ampliar foto">
                            <Medio publicacion={publicacion} />
                        </button>
                    )
                )}
                <div className="muro-resumen">
                    <QuienesGustan publicacion={publicacion} miUid={user.uid} />
                    <Cifras comentarios={total} compartidos={compartidos.total} onAbrir={() => setComentando(true)} />
                </div>
            </Tarjeta>
            {comentando && <ModalComentarios publicacion={publicacion} likes={likes} onCerrar={cerrarComentarios} />}
        </>
    );
}

function Anuncio({ anuncio, ...acciones }) {
    return (
        <Tarjeta tipo="Anuncio" fecha={anuncio.fecha} {...acciones} pie={<Compartir texto={anuncio.text} />}>
            <p className="muro-anuncio" style={{ backgroundColor: anuncio.color }}>{anuncio.text}</p>
        </Tarjeta>
    );
}

function Empleo({ curriculo, ...acciones }) {
    const persona = curriculo.persona || "Sin nombre";

    return (
        <Tarjeta
            tipo="Busca trabajo"
            fecha={curriculo.timestamp}
            {...acciones}
            pie={(
                <>
                    <a href={curriculo.url} target="_blank" rel="noopener noreferrer">Ver currículum</a>
                    <Compartir texto={`${persona} busca trabajo: ${curriculo.comment || ""}`} url={curriculo.url} />
                </>
            )}
        >
            <div className="muro-empleo">
                {curriculo.fotoUrl && <img src={curriculo.fotoUrl} alt={`Foto de ${persona}`} loading="lazy" />}
                <div>
                    <strong>{persona}</strong>
                    <span>{curriculo.comment}</span>
                </div>
            </div>
        </Tarjeta>
    );
}

// Qué se borra y cómo se nombra según el tipo.
const ELIMINAR = {
    publicacion: {
        titulo: "Eliminar publicación",
        // Primero la publicación: si eso falla, sus comentarios siguen intactos.
        // Después se limpian comentarios y compartidos; si eso falla, solo quedan sin uso.
        accion: async (p) => {
            await eliminarPublicacion(p);
            await borrarInteracciones(p.id).catch((e) => console.warn("No se pudieron borrar comentarios y compartidos:", e.code));
        },
    },
    anuncio: { titulo: "Eliminar anuncio", accion: (a) => deleteDoc(doc(db, "announcements", a.id)) },
    empleo: { titulo: "Eliminar currículum", accion: eliminarCurriculo },
};

// Publicaciones, anuncios y currículums en una sola lista, lo más reciente primero.
export default function Muro() {
    const { user } = useSesion();
    const { publicaciones, cargando, error } = usePublicaciones();
    const { anuncios, error: errorAnuncios } = useAnuncios();
    const { curriculos, error: errorCurriculos } = useCurriculos();
    const likes = useMeGusta(user);
    const [limite, setLimite] = useState(POR_PAGINA);
    const cargarMas = useCallback(() => setLimite((n) => n + POR_PAGINA), []);
    const [ampliada, setAmpliada] = useState(null);
    // Sube al cerrar el visor de fotos, para que las tarjetas vuelvan a contar sus comentarios.
    const [refresco, setRefresco] = useState(0);
    const [editando, setEditando] = useState(null);
    const [borrando, setBorrando] = useState(null);

    const elementos = useMemo(() => [
        ...publicaciones.map((dato) => ({ tipo: "publicacion", dato, fecha: milisegundos(dato.timestamp) })),
        ...(anuncios || []).map((dato) => ({ tipo: "anuncio", dato, fecha: milisegundos(dato.fecha) })),
        ...(curriculos || []).map((dato) => ({ tipo: "empleo", dato, fecha: milisegundos(dato.timestamp) })),
    ].sort((a, b) => b.fecha - a.fecha), [publicaciones, anuncios, curriculos]);

    const esperando = cargando || (!anuncios && !errorAnuncios) || (!curriculos && !errorCurriculos);
    if (esperando) return <EsqueletoMuro />;

    // Se busca en la lista viva para que los Me gusta se actualicen dentro del visor.
    const abierta = ampliada && publicaciones.find((p) => p.id === ampliada);
    const huboError = error || errorAnuncios || errorCurriculos;

    return (
        <div className="muro">
            {huboError && <Aviso tipo="error">Parte del contenido no se pudo cargar. Recarga la página para intentar de nuevo.</Aviso>}
            {likes.error && <Aviso tipo="error">No se pudo guardar tu Me gusta. Intenta de nuevo.</Aviso>}
            {!elementos.length && !huboError && <Aviso>Todavía no hay publicaciones.</Aviso>}
            {elementos.slice(0, limite).map(({ tipo, dato }) => {
                const acciones = { onEditar: () => setEditando({ tipo, dato }), onEliminar: () => setBorrando({ tipo, dato }) };
                const clave = `${tipo}-${dato.id}`;
                if (tipo === "anuncio") return <Anuncio key={clave} anuncio={dato} {...acciones} />;
                if (tipo === "empleo") return <Empleo key={clave} curriculo={dato} {...acciones} />;
                return (
                    <Publicacion
                        key={clave}
                        publicacion={dato}
                        likes={likes}
                        refresco={refresco}
                        onAmpliar={() => setAmpliada(dato.id)}
                        {...acciones}
                    />
                );
            })}
            {elementos.length > limite && <CargarMas key={limite} onCargar={cargarMas} />}
            {elementos.length > POR_PAGINA && elementos.length <= limite && <p className="muro-fin">Ya viste todas las publicaciones.</p>}
            {abierta && <VisorPublicacion publicacion={abierta} likes={likes} onCerrar={() => { setAmpliada(null); setRefresco((n) => n + 1); }} />}
            {editando?.tipo === "publicacion" && <EditorPublicacion publicacion={editando.dato} onCerrar={() => setEditando(null)} />}
            {editando?.tipo === "anuncio" && <AnuncioAdmin anuncio={editando.dato} onCerrar={() => setEditando(null)} />}
            {editando?.tipo === "empleo" && <EditorCurriculo curriculo={editando.dato} onCerrar={() => setEditando(null)} />}
            {borrando && (
                <Confirmar
                    titulo={ELIMINAR[borrando.tipo].titulo}
                    mensaje="Se borra para todos y no se puede recuperar."
                    accion={() => ELIMINAR[borrando.tipo].accion(borrando.dato)}
                    onCerrar={() => setBorrando(null)}
                />
            )}
        </div>
    );
}
