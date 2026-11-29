import { useState } from "react";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { fechaLarga, useAnuncios } from "../hooks/useAnuncios";
import { useSesion } from "../hooks/useSesion";
import Modal from "./Modal";
import Confirmar from "./Confirmar";
import AnuncioAdmin from "./anunciosPublicidad";
import { Aviso } from "./Estados";
import { EsqueletoRejilla } from "./Esqueletos";

export default function Cartelera() {
    const { anuncios, error } = useAnuncios();
    const { esAdmin } = useSesion();
    const [abierto, setAbierto] = useState(null);
    const [editando, setEditando] = useState(null);
    const [borrando, setBorrando] = useState(null);

    if (error) return <Aviso tipo="error">No se pudieron cargar los anuncios. Recarga la página para intentar de nuevo.</Aviso>;
    if (!anuncios) return <EsqueletoRejilla texto="Cargando anuncios..." />;
    if (!anuncios.length) return <Aviso>Todavía no hay anuncios publicados.</Aviso>;

    return (
        <section aria-label="Anuncios">
            <div className="cartelera">
                {anuncios.map((anuncio) => (
                    <button type="button" key={anuncio.id} className="anuncio" style={{ backgroundColor: anuncio.color }} onClick={() => setAbierto(anuncio)}>
                        <FontAwesomeIcon icon={faQuoteLeft} />
                        <span className="anuncio-texto">{anuncio.text}</span>
                        {anuncio.fecha && <time dateTime={anuncio.fecha.toISOString()}>{fechaLarga(anuncio.fecha)}</time>}
                    </button>
                ))}
            </div>
            {abierto && (
                <Modal titulo="Anuncio" onCerrar={() => setAbierto(null)} className="anuncio-abierto" style={{ backgroundColor: abierto.color }}>
                    <p>{abierto.text}</p>
                    {esAdmin && (
                        <div className="acciones">
                            <button type="button" className="boton boton-claro" onClick={() => { setEditando(abierto); setAbierto(null); }}>Editar</button>
                            <button type="button" className="boton boton-peligro" onClick={() => { setBorrando(abierto); setAbierto(null); }}>Eliminar</button>
                        </div>
                    )}
                </Modal>
            )}
            {editando && <AnuncioAdmin anuncio={editando} onCerrar={() => setEditando(null)} />}
            {borrando && (
                <Confirmar
                    titulo="Eliminar anuncio"
                    mensaje="El anuncio se borra para todos y no se puede recuperar."
                    accion={() => deleteDoc(doc(db, "announcements", borrando.id))}
                    onCerrar={() => setBorrando(null)}
                />
            )}
        </section>
    );
}
