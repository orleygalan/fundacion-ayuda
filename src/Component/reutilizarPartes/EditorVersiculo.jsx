import { useState } from "react";
import { Share2 } from "lucide-react";
import { publicarVersiculo, tonoDe, TONOS_VERSICULO, useVersiculoDeHoy } from "../hooks/versiculo";
import { mensajeDeError } from "../hooks/tiempo";
import Modal from "./Modal";
import TextoAuto from "./TextoAuto";
import { CabezaCreador } from "./Creador";

// Mismo esquema que crear historia, publicación y anuncio: controles a la izquierda
// y, a la derecha, la tarjeta amarilla tal como se verá en Mi Día.
export default function EditorVersiculo({ onCerrar }) {
    const actual = useVersiculoDeHoy();
    const [texto, setTexto] = useState(actual?.texto || "");
    const [cita, setCita] = useState(actual?.cita || "");
    const [tono, setTono] = useState(tonoDe(actual));
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    const titulo = actual ? "Editar versículo" : "Nuevo versículo";
    const completo = texto.trim() && cita.trim();
    const sinCambios = actual && texto.trim() === actual.texto && cita.trim() === actual.cita && tono === tonoDe(actual);

    const publicar = async (e) => {
        e.preventDefault();
        if (!completo || guardando) return;
        setGuardando(true);
        setError(null);
        try {
            await publicarVersiculo({ texto: texto.trim(), cita: cita.trim(), tono });
            onCerrar();
        } catch (err) {
            console.error("Error al publicar el versículo:", err);
            setError(mensajeDeError(err));
            setGuardando(false);
        }
    };

    const cerrar = () => { if (!guardando) onCerrar(); };

    return (
        <Modal titulo={titulo} onCerrar={cerrar} className="creador">
            <form className="creador-editor" onSubmit={publicar}>
                <aside className="creador-panel">
                    <CabezaCreador titulo={titulo} />

                    <div className="creador-controles">
                        <label className="creador-texto">
                            <span>Versículo</span>
                            <TextoAuto className="campo" rows="4" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Porque de tal manera amó Dios al mundo..." />
                        </label>
                        <label className="creador-texto">
                            <span>Cita</span>
                            <input className="campo" value={cita} onChange={(e) => setCita(e.target.value)} placeholder="Juan 3:16" />
                        </label>
                        <fieldset>
                            <legend>Color de la tarjeta</legend>
                            <div className="creador-fondos">
                                {TONOS_VERSICULO.map(([valor, nombre]) => (
                                    <button type="button" key={valor} className={`tono-${valor}`} style={{ background: "var(--tono)" }} aria-label={nombre} title={nombre} aria-pressed={valor === tono} onClick={() => setTono(valor)} />
                                ))}
                            </div>
                        </fieldset>
                        <p className="creador-ayuda">Se muestra solo hoy: a medianoche desaparece y al día siguiente puedes subir otro.</p>
                        {error && <p className="mensaje-error" role="alert">{error}</p>}
                    </div>

                    <footer>
                        <button type="button" className="creador-descartar" onClick={cerrar} disabled={guardando}>Cancelar</button>
                        <button type="submit" className="creador-compartir" disabled={!completo || guardando || sinCambios}>
                            {guardando ? "Publicando..." : actual ? "Guardar cambios" : "Publicar"}
                        </button>
                    </footer>
                </aside>

                <section className="creador-lienzo" aria-label="Vista previa">
                    <p>Vista previa</p>
                    <div className="creador-escenario">
                        <figure className={`versiculo-dia tono-${tono} versiculo-previa`}>
                            <div className="versiculo-cabeza"><h1>Versículo del día</h1></div>
                            <blockquote className={texto.trim() ? undefined : "creador-vacio"}>“{texto.trim() || "Escribe el versículo"}”</blockquote>
                            <figcaption>
                                <cite className={cita.trim() ? undefined : "creador-vacio"}>{cita.trim() || "Libro capítulo:versículo"}</cite>
                                <span className="boton boton-chico" aria-hidden="true"><Share2 size={18} /> Compartir</span>
                            </figcaption>
                        </figure>
                    </div>
                </section>
            </form>
        </Modal>
    );
}
