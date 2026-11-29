import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { marcarPropio } from "../hooks/propios";
import Modal from "./Modal";
import { CabezaCreador, TarjetaPrevia } from "./Creador";

const COLORES = [
    ["#ffadad", "Rojo"], ["#ffd6a5", "Naranja"], ["#fdffb6", "Amarillo"], ["#caffbf", "Verde"], ["#9bf6ff", "Celeste"],
    ["#a0c4ff", "Azul"], ["#bdb2ff", "Morado"], ["#ffc6ff", "Rosa"], ["#fffffc", "Blanco"], ["#d4f0f0", "Menta"],
];

export default function AnuncioAdmin({ anuncio, onCerrar }) {
    const [texto, setTexto] = useState(anuncio?.text || "");
    const [color, setColor] = useState(anuncio?.color || COLORES[0][0]);
    const titulo = anuncio ? "Editar anuncio" : "Nuevo anuncio";
    const [publicando, setPublicando] = useState(false);
    const [error, setError] = useState(null);

    const publicar = async (e) => {
        e.preventDefault();
        if (!texto.trim() || publicando) return;
        setPublicando(true);
        setError(null);
        try {
            const cambios = { text: texto.trim(), color };
            if (anuncio) await updateDoc(doc(db, "announcements", anuncio.id), cambios);
            else {
                const id = uuidv4();
                marcarPropio(id);
                await setDoc(doc(db, "announcements", id), { ...cambios, timestamp: new Date() });
            }
            onCerrar();
        } catch (err) {
            console.error("Error al publicar el anuncio:", err);
            setError("No se pudo publicar el anuncio. Intenta de nuevo.");
            setPublicando(false);
        }
    };

    const cerrar = () => { if (!publicando) onCerrar(); };

    return (
        <Modal titulo={titulo} onCerrar={cerrar} className="creador">
            <form className="creador-editor" onSubmit={publicar}>
                <aside className="creador-panel">
                    <CabezaCreador titulo={titulo} />

                    <div className="creador-controles">
                        <label className="creador-texto">
                            <span>Texto del anuncio</span>
                            <textarea className="campo" rows="6" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu anuncio aquí..." />
                        </label>

                        <fieldset>
                            <legend>Color</legend>
                            <div className="creador-fondos">
                                {COLORES.map(([valor, nombre]) => (
                                    <button type="button" key={valor} style={{ background: valor }} aria-label={nombre} title={nombre} aria-pressed={valor === color} onClick={() => setColor(valor)} />
                                ))}
                            </div>
                        </fieldset>

                        {error && <p className="mensaje-error" role="alert">{error}</p>}
                    </div>

                    <footer>
                        <button type="button" className="creador-descartar" onClick={cerrar} disabled={publicando}>Cancelar</button>
                        <button type="submit" className="creador-compartir" disabled={!texto.trim() || publicando}>
                            {publicando ? "Guardando..." : anuncio ? "Guardar cambios" : "Publicar"}
                        </button>
                    </footer>
                </aside>

                <section className="creador-lienzo" aria-label="Vista previa">
                    <p>Vista previa</p>
                    <div className="creador-escenario">
                        <TarjetaPrevia tipo="Anuncio">
                            <p className="muro-anuncio" style={{ backgroundColor: color }}>
                                {texto.trim() || <span className="creador-vacio">Escribe tu anuncio aquí...</span>}
                            </p>
                        </TarjetaPrevia>
                    </div>
                </section>
            </form>
        </Modal>
    );
}
