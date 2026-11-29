import { useState } from "react";
import { faPlay, faImages } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { usePublicaciones } from "../hooks/usePublicaciones";
import Pagina from "../reutilizarPartes/Pagina";
import Medio from "../reutilizarPartes/Medio";
import Visor from "../reutilizarPartes/Visor";
import { esVideo } from "../reutilizarPartes/esVideo";
import { Aviso } from "../reutilizarPartes/Estados";
import { EsqueletoRejilla } from "../reutilizarPartes/Esqueletos";

function Fotos() {
    const { publicaciones: todas, cargando, error } = usePublicaciones();
    const publicaciones = todas.filter((p) => p.url);
    const [abierta, setAbierta] = useState(null);

    if (cargando) return <EsqueletoRejilla texto="Cargando la galería..." cantidad={8} alto={180} />;
    if (error) return <Aviso tipo="error">No se pudo cargar la galería. Recarga la página para intentar de nuevo.</Aviso>;
    if (!publicaciones.length) return <Aviso>La galería está vacía por ahora.</Aviso>;

    return (
        <>
            <div className="galeria">
                {publicaciones.map((publicacion, indice) => (
                    <button type="button" key={publicacion.id} onClick={() => setAbierta(indice)} aria-label={`Abrir elemento ${indice + 1}`}>
                        <Medio publicacion={publicacion} controles={false} />
                        {esVideo(publicacion) && <span className="marca-video"><FontAwesomeIcon icon={faPlay} /></span>}
                    </button>
                ))}
            </div>
            {abierta !== null && (
                <Visor publicaciones={publicaciones} indice={abierta} onCambiar={setAbierta} onCerrar={() => setAbierta(null)} />
            )}
        </>
    );
}

export default function Galeria() {
    return (
        <Pagina titulo="Galería" texto="Momentos que hemos compartido." tono="rosa" icono={faImages}>
            <Fotos />
        </Pagina>
    );
}
