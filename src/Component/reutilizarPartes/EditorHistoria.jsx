import { useState } from "react";
import { crearHistoria, DURACIONES, editarHistoria } from "../hooks/contenido";
import { mensajeDeError } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import Medio from "./Medio";
import SelectorArchivo from "./SelectorArchivo";
import { useVistaPrevia } from "../hooks/useVistaPrevia";

// El fondo se guarda tal cual y se usa como "background", así que admite degradados.
const FONDOS = [
    ["#10271f", "Verde oscuro"], ["#1f7a2e", "Verde"], ["#14306b", "Azul"],
    ["#a8101f", "Rojo"], ["#6b2fa0", "Morado"], ["#8a4300", "Café"],
    ["linear-gradient(135deg, #1877f2, #6a2ee8)", "Azul y morado"],
    ["linear-gradient(135deg, #f5576c, #f093fb)", "Rosa"],
    ["linear-gradient(135deg, #f7971e, #ffd200)", "Atardecer"],
    ["linear-gradient(135deg, #11998e, #38ef7d)", "Menta"],
];
const MAXIMO = 250;

// Sin "historia" crea una nueva; con ella solo cambia el texto y la duración.
export default function EditorHistoria({ historia, onCerrar }) {
    const { user } = useSesion();
    const [texto, setTexto] = useState(historia?.texto || "");
    const [archivo, setArchivo] = useState(null);
    const [fondo, setFondo] = useState(historia?.fondo || FONDOS[0][0]);
    const [horas, setHoras] = useState(historia?.horas || DURACIONES[0].horas);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);
    const vista = useVistaPrevia(archivo);

    const medio = historia?.url ? historia : archivo && vista ? { url: vista, type: archivo.type } : null;
    const titulo = historia ? "Editar historia" : "Tu historia";
    const vacia = !texto.trim() && !medio;
    const nombre = user?.displayName || user?.email || "Tú";

    const elegirArchivo = (a) => { setArchivo(a); setError(null); };

    // Descartar en una historia nueva la deja en blanco, como en Facebook.
    const descartar = () => {
        if (historia) return onCerrar();
        setTexto("");
        setArchivo(null);
        setFondo(FONDOS[0][0]);
        setError(null);
    };

    const enviar = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setError(null);
        try {
            if (historia) await editarHistoria(historia, { texto: texto.trim(), horas });
            else await crearHistoria({ texto: texto.trim(), archivo, fondo, horas, autor: user });
            onCerrar();
        } catch (err) {
            console.error("Error al guardar la historia:", err);
            setError(mensajeDeError(err));
            setGuardando(false);
        }
    };

    return (
        <Modal titulo={historia ? "Editar historia" : "Crear historia"} onCerrar={() => { if (!guardando) onCerrar(); }} className="creador crear-historia">
            <form className="creador-editor" onSubmit={enviar}>
                <aside className="creador-panel">
                    <header>
                        <h2>{titulo}</h2>
                        <div className="creador-yo">
                            <img src={user?.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                            <strong>{nombre}</strong>
                        </div>
                    </header>

                    <div className="creador-controles">
                        <label className="creador-texto">
                            <span>Texto</span>
                            <textarea className="campo" rows="4" maxLength={MAXIMO} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Empieza a escribir" />
                            <small>{texto.length}/{MAXIMO}</small>
                        </label>

                        {!historia && !archivo && (
                            <fieldset>
                                <legend>Fondos</legend>
                                <div className="creador-fondos">
                                    {FONDOS.map(([valor, nombreFondo]) => (
                                        <button type="button" key={valor} style={{ background: valor }} aria-label={nombreFondo} title={nombreFondo} aria-pressed={valor === fondo} onClick={() => setFondo(valor)} />
                                    ))}
                                </div>
                            </fieldset>
                        )}

                        {!historia && (
                            <fieldset>
                                <legend>Foto o video</legend>
                                <div className="creador-archivo">
                                    <SelectorArchivo texto={archivo ? "Cambiar" : "Agregar foto o video"} onElegir={elegirArchivo} onError={setError} />
                                    {archivo && <button type="button" className="creador-quitar" onClick={() => setArchivo(null)}>Quitar</button>}
                                </div>
                            </fieldset>
                        )}

                        <fieldset>
                            <legend>Duración</legend>
                            <div className="historia-duracion">
                                {DURACIONES.map((d) => (
                                    <label key={d.horas}>
                                        <input type="radio" name="horas" checked={horas === d.horas} onChange={() => setHoras(d.horas)} />
                                        <span>{d.etiqueta}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        {error && <p className="mensaje-error" role="alert">{error}</p>}
                    </div>

                    <footer>
                        <button type="button" className="creador-descartar" onClick={descartar} disabled={guardando}>
                            {historia ? "Cancelar" : "Descartar"}
                        </button>
                        <button type="submit" className="creador-compartir" disabled={guardando || vacia}>
                            {guardando ? "Guardando..." : historia ? "Guardar cambios" : "Compartir en historia"}
                        </button>
                    </footer>
                </aside>

                <section className="creador-lienzo" aria-label="Vista previa">
                    <p>Vista previa</p>
                    <div className="historia-previa" style={medio ? undefined : { background: fondo }}>
                        <div className="historia-previa-cabeza" aria-hidden="true">
                            <i />
                            <span><img src={user?.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />{nombre}</span>
                        </div>
                        {medio && <Medio publicacion={medio} controles={false} />}
                        {texto.trim()
                            ? <p className={medio ? "historia-pie" : "historia-frase"}>{texto}</p>
                            : !medio && <p className="historia-frase vacia">Empieza a escribir</p>}
                    </div>
                </section>
            </form>
        </Modal>
    );
}
