import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { useHistorias } from "../hooks/useHistorias";
import { useSesion } from "../hooks/useSesion";
import EditorHistoria from "./EditorHistoria";
import Modal from "./Modal";
import VisorHistorias from "./VisorHistorias";
import { esVideo } from "./esVideo";
import { EsqueletoHistorias } from "./Esqueletos";

const CLAVE = "historias-vistas";

const leerVistas = () => {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) || [];
    } catch {
        return [];
    }
};

function Portada({ historia }) {
    if (historia.url && esVideo(historia)) return <video src={`${historia.url}#t=0.1`} muted playsInline preload="metadata" />;
    if (historia.url) return <img src={historia.url} alt="" loading="lazy" />;
    return <span className="historia-frase" style={{ background: historia.fondo }}>{historia.texto}</span>;
}

export default function Historias() {
    const { user, esAdmin } = useSesion();
    const { grupos, cargando, error } = useHistorias(user.uid);
    const [vistas, setVistas] = useState(leerVistas);
    const [abierta, setAbierta] = useState(null);
    const [creando, setCreando] = useState(false);
    const [soloAdmins, setSoloAdmins] = useState(false);

    const marcarVista = useCallback((id) => {
        setVistas((previas) => {
            if (previas.includes(id)) return previas;
            const nuevas = [...previas, id].slice(-200);
            try {
                localStorage.setItem(CLAVE, JSON.stringify(nuevas));
            } catch {
                // Sin almacenamiento, el aro de "nueva" vuelve a salir en otra visita.
            }
            return nuevas;
        });
    }, []);

    const cerrar = useCallback(() => setAbierta(null), []);

    const abrir = (grupo) => {
        const primera = grupo.historias.find((h) => !vistas.includes(h.id)) || grupo.historias[0];
        setAbierta({ uid: grupo.uid, id: primera.id });
    };

    return (
        <section className="historias" aria-label="Historias">
            <div className="historias-fila">
                {/* Todos ven la tarjeta con su foto; solo los administradores pueden crear. */}
                <button type="button" className="historia crear" onClick={() => (esAdmin ? setCreando(true) : setSoloAdmins(true))}>
                    <img src={user.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                    <span className="historia-mas"><Plus size={20} aria-hidden="true" /></span>
                    <strong>Crear historia</strong>
                </button>
                {grupos.map((grupo) => {
                    const nueva = grupo.historias.some((h) => !vistas.includes(h.id));
                    return (
                        <button type="button" key={grupo.uid} className="historia" onClick={() => abrir(grupo)} aria-label={`Historias de ${grupo.ultima.autorNombre}${nueva ? ", sin ver" : ""}`}>
                            <Portada historia={grupo.ultima} />
                            <img className={nueva ? "historia-autor nueva" : "historia-autor"} src={grupo.ultima.autorFoto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                            <strong>{grupo.ultima.autorNombre}</strong>
                        </button>
                    );
                })}
                {cargando && <EsqueletoHistorias />}
                {error && !grupos.length && <p className="historias-vacio">Las historias no están disponibles todavía.</p>}
            </div>
            {creando && <EditorHistoria onCerrar={() => setCreando(false)} />}
            {soloAdmins && (
                <Modal titulo="Historias" onCerrar={() => setSoloAdmins(false)} className="confirmar">
                    <h2>Historias</h2>
                    <p>Por ahora solo los administradores del ministerio pueden publicar historias. Aquí verás todas las que compartan.</p>
                    <div className="acciones">
                        <button type="button" className="boton" onClick={() => setSoloAdmins(false)}>Entendido</button>
                    </div>
                </Modal>
            )}
            {abierta && <VisorHistorias grupos={grupos} inicial={abierta} onVista={marcarVista} onCerrar={cerrar} />}
        </section>
    );
}
