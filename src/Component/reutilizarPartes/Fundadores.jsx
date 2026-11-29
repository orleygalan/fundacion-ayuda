import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { ponerFoto, quitarFoto } from "../hooks/fotosFundadores";
import { mensajeDeError } from "../hooks/tiempo";
import { useDatos } from "../hooks/useDatos";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import Confirmar from "./Confirmar";

const TONOS = ["lima", "sol", "cielo", "coral", "lila", "menta", "rosa"];
const LIMITE = 10 * 1024 * 1024;

const iniciales = (nombre) => nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

function Fundador({ nombre, foto, tono, onAmpliar, onQuitar }) {
    const { esAdmin } = useSesion();
    const [subiendo, setSubiendo] = useState(false);
    const [error, setError] = useState(null);

    const elegir = async (e) => {
        const archivo = e.target.files[0];
        e.target.value = "";
        if (!archivo) return;
        if (!archivo.type.startsWith("image/") || archivo.size > LIMITE) {
            setError("Elige una imagen de máximo 10 MB.");
            return;
        }
        setSubiendo(true);
        setError(null);
        try {
            await ponerFoto(nombre, archivo, foto);
        } catch (err) {
            console.error("Error al subir la foto:", err);
            setError(mensajeDeError(err));
        } finally {
            setSubiendo(false);
        }
    };

    return (
        <li className={`fundador tono-${tono}`}>
            {foto ? (
                <button type="button" className="fundador-foto" onClick={onAmpliar} aria-label={`Ampliar la foto de ${nombre}`}>
                    <img src={foto.url} alt={`Foto de ${nombre}`} loading="lazy" />
                </button>
            ) : (
                <div className="fundador-foto" aria-hidden="true">{iniciales(nombre)}</div>
            )}
            <h3>{nombre}</h3>
            {esAdmin && (
                <div className="fundador-acciones">
                    <label className="boton boton-chico">
                        <Camera size={16} aria-hidden="true" />
                        {subiendo ? "Subiendo..." : foto ? "Cambiar" : "Poner foto"}
                        <input type="file" accept="image/*" className="solo-lector" disabled={subiendo} onChange={elegir} />
                    </label>
                    {foto && (
                        <button type="button" className="boton-icono peligro" onClick={onQuitar} aria-label={`Quitar la foto de ${nombre}`}>
                            <Trash2 size={18} aria-hidden="true" />
                        </button>
                    )}
                </div>
            )}
            {error && <p className="mensaje-error" role="alert">{error}</p>}
        </li>
    );
}

export default function Fundadores() {
    const { fundadores, fotosFundadores } = useDatos();
    const [ampliado, setAmpliado] = useState(null);
    const [quitando, setQuitando] = useState(null);

    if (!fundadores.length) return null;

    return (
        <section aria-label="Fundadores">
            <div className="info-titulo">
                <h2>Nuestros fundadores</h2>
                <p>Las personas que sembraron la primera semilla.</p>
            </div>
            <ul className="galeria-fundadores">
                {fundadores.map((nombre, i) => (
                    <Fundador
                        key={`${i}-${nombre}`}
                        nombre={nombre}
                        foto={fotosFundadores[nombre]}
                        tono={TONOS[i % TONOS.length]}
                        onAmpliar={() => setAmpliado(nombre)}
                        onQuitar={() => setQuitando(nombre)}
                    />
                ))}
            </ul>
            {ampliado && fotosFundadores[ampliado] && (
                <Modal titulo={ampliado} onCerrar={() => setAmpliado(null)} className="visor">
                    <img src={fotosFundadores[ampliado].url} alt={`Foto de ${ampliado}`} />
                    <p className="visor-texto"><strong>{ampliado}</strong></p>
                </Modal>
            )}
            {quitando && (
                <Confirmar
                    titulo="Quitar foto"
                    mensaje={`Se borra la foto de ${quitando} para todos.`}
                    textoAccion="Quitar"
                    accion={() => quitarFoto(quitando, fotosFundadores[quitando])}
                    onCerrar={() => setQuitando(null)}
                />
            )}
        </section>
    );
}
