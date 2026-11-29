import { esVideo } from "./esVideo";

export default function Medio({ publicacion, controles = true }) {
    const descripcion = publicacion.metadatoComment || "Publicación del ministerio";

    if (esVideo(publicacion)) {
        return <video key={publicacion.url} src={publicacion.url} controls={controles} preload="metadata" playsInline aria-label={descripcion} />;
    }
    return <img src={publicacion.url} alt={descripcion} loading="lazy" />;
}
