import { useState } from "react";
import { Briefcase, FileText, User } from "lucide-react";
import { haceCuanto } from "../hooks/tiempo";
import MenuOpciones from "./MenuOpciones";
import Compartir from "./Compartir";
import Modal from "./Modal";

const TONOS = ["lila", "sol", "cielo", "lima", "coral", "menta", "rosa"];

// Personas que buscan trabajo. Con "onEditar" y "onEliminar" muestra el menú de administrador.
export default function TarjetasEmpleo({ curriculos, onEditar, onEliminar }) {
    const [ampliado, setAmpliado] = useState(null);

    return (
        <>
            <ul className="empleos">
                {curriculos.map((c, i) => {
                    const persona = c.persona || "Sin nombre";
                    const oficio = c.comment || "Busca trabajo";
                    const cuando = haceCuanto(c.timestamp);

                    return (
                        <li key={c.id} className={`empleo tono-${TONOS[i % TONOS.length]}`}>
                            <div className="empleo-portada">
                                {c.fotoUrl ? (
                                    <button type="button" className="empleo-foto" onClick={() => setAmpliado(c)} aria-label={`Ampliar la foto de ${persona}`}>
                                        <img src={c.fotoUrl} alt={`Foto de ${persona}`} loading="lazy" />
                                    </button>
                                ) : (
                                    <span className="empleo-foto"><User size={72} strokeWidth={1.5} aria-label="Sin foto" /></span>
                                )}
                                <span className="empleo-etiqueta"><Briefcase size={14} aria-hidden="true" /> Busca trabajo</span>
                            </div>
                            <div className="empleo-datos">
                                <p className="empleo-oficio">{oficio}</p>
                                <h3>{persona}</h3>
                                {cuando && <small>Publicado: {cuando.toLowerCase()}</small>}
                            </div>
                            <div className="empleo-acciones">
                                <a className="boton boton-chico" href={c.url} target="_blank" rel="noopener noreferrer">
                                    <FileText size={16} aria-hidden="true" /> Ver currículum
                                </a>
                                <Compartir className="empleo-compartir" soloIcono texto={`${persona} busca trabajo: ${oficio}`} url={c.url} />
                            </div>
                            {onEditar && (
                                <MenuOpciones etiqueta={`Opciones de ${persona}`} onEditar={() => onEditar(c)} onEliminar={() => onEliminar(c)} />
                            )}
                        </li>
                    );
                })}
            </ul>
            {ampliado && (
                <Modal titulo={ampliado.persona || "Foto"} onCerrar={() => setAmpliado(null)} className="visor">
                    <img src={ampliado.fotoUrl} alt={`Foto de ${ampliado.persona || "la persona"}`} />
                    <p className="visor-texto"><strong>{ampliado.persona}</strong></p>
                </Modal>
            )}
        </>
    );
}
