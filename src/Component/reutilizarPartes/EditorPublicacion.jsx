import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { crearPublicacion, editarPublicacion } from "../hooks/contenido";
import { mensajeDeError } from "../hooks/tiempo";
import Modal from "./Modal";
import Medio from "./Medio";
import Confirmar from "./Confirmar";
import SelectorArchivo from "./SelectorArchivo";
import { CabezaCreador, TarjetaPrevia } from "./Creador";
import { esVideo } from "./esVideo";
import { useVistaPrevia } from "../hooks/useVistaPrevia";

// Sin "publicacion" crea una nueva; con ella, la edita.
export default function EditorPublicacion({ publicacion, pedirArchivo = false, onCerrar, onPublicado }) {
    const textoInicial = publicacion?.metadatoComment || "";
    const [texto, setTexto] = useState(textoInicial);
    const [archivo, setArchivo] = useState(null);
    const [quitar, setQuitar] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [confirmarSalida, setConfirmarSalida] = useState(false);
    const [confirmarQuitar, setConfirmarQuitar] = useState(false);
    const [error, setError] = useState(null);
    const vista = useVistaPrevia(archivo);

    let medio = null;
    if (archivo) medio = vista && { url: vista, type: archivo.type, metadatoComment: archivo.name };
    else if (publicacion?.url && !quitar) medio = publicacion;

    const hayCambios = texto !== textoInicial || !!archivo || quitar;
    const vacia = !texto.trim() && !medio;
    const titulo = publicacion ? "Editar publicación" : "Crear publicación";

    const salir = () => {
        if (guardando) return;
        if (hayCambios) setConfirmarSalida(true);
        else onCerrar();
    };

    const enviar = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setError(null);
        try {
            const datos = { texto: texto.trim(), archivo, quitar };
            if (publicacion) await editarPublicacion(publicacion, datos);
            else await crearPublicacion(datos);
            onPublicado?.();
            onCerrar();
        } catch (err) {
            console.error("Error al guardar la publicación:", err);
            setError(mensajeDeError(err));
            setGuardando(false);
        }
    };

    const elegir = (nuevo) => { setArchivo(nuevo); setQuitar(false); setError(null); };
    const quitarArchivo = () => { setArchivo(null); setQuitar(true); };

    return (
        <Modal titulo={titulo} onCerrar={salir} className="creador">
            <form className="creador-editor" onSubmit={enviar}>
                <aside className="creador-panel">
                    <CabezaCreador titulo={titulo} />

                    <div className="creador-controles">
                        <label className="creador-texto">
                            <span>Texto</span>
                            <textarea className="campo" rows="6" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="¿Qué quieres compartir?" />
                        </label>

                        <fieldset>
                            <legend>Foto o video</legend>
                            {medio ? (
                                <>
                                    <div className="creador-adjunto">
                                        <div className="creador-miniatura"><Medio publicacion={medio} controles={false} /></div>
                                        <div className="creador-adjunto-datos">
                                            <strong>{archivo?.name || "Archivo publicado"}</strong>
                                            <span>{esVideo(medio) ? "Video" : "Foto"}</span>
                                        </div>
                                    </div>
                                    <div className="creador-archivo">
                                        <SelectorArchivo texto="Cambiar" onElegir={elegir} onError={setError} />
                                        <button type="button" className="creador-quitar" onClick={() => (medio === publicacion ? setConfirmarQuitar(true) : quitarArchivo())}>
                                            Quitar
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <SelectorArchivo className="creador-soltar" autoAbrir={pedirArchivo} onElegir={elegir} onError={setError}>
                                    <span><ImagePlus size={22} aria-hidden="true" /></span>
                                    <strong>Agregar foto o video</strong>
                                    <small>Imágenes o videos de hasta 100 MB</small>
                                </SelectorArchivo>
                            )}
                        </fieldset>

                        {error && <p className="mensaje-error" role="alert">{error}</p>}
                    </div>

                    <footer>
                        <button type="button" className="creador-descartar" onClick={salir} disabled={guardando}>Cancelar</button>
                        <button type="submit" className="creador-compartir" disabled={guardando || vacia || (!!publicacion && !hayCambios)}>
                            {guardando ? "Guardando..." : publicacion ? "Guardar cambios" : "Publicar"}
                        </button>
                    </footer>
                </aside>

                <section className="creador-lienzo" aria-label="Vista previa">
                    <p>Vista previa</p>
                    <div className="creador-escenario">
                        <TarjetaPrevia meGusta>
                            {texto.trim()
                                ? <p className={medio ? "muro-texto" : "muro-texto grande"}>{texto}</p>
                                : !medio && <p className="muro-texto grande creador-vacio">¿Qué quieres compartir?</p>}
                            {medio && <div className="muro-medio"><Medio publicacion={medio} controles={false} /></div>}
                        </TarjetaPrevia>
                    </div>
                </section>
            </form>

            {confirmarSalida && (
                <Confirmar
                    titulo="Descartar publicación"
                    mensaje="Se perderá lo que no has publicado."
                    textoAccion="Descartar"
                    accion={onCerrar}
                    onCerrar={() => setConfirmarSalida(false)}
                />
            )}
            {confirmarQuitar && (
                <Confirmar
                    titulo="Quitar archivo"
                    mensaje="La foto o el video se borrará al guardar los cambios."
                    textoAccion="Quitar"
                    accion={quitarArchivo}
                    onCerrar={() => setConfirmarQuitar(false)}
                />
            )}
        </Modal>
    );
}
