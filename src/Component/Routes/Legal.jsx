import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { NOMBRE } from "../confgSDK/marca";
import { useDatos } from "../hooks/useDatos";
import { DOCUMENTOS, VIGENCIA } from "../reutilizarPartes/documentosLegales";

// Páginas propias del ministerio; se pueden leer con o sin sesión.
export default function Legal({ tipo }) {
    const { correo, nit } = useDatos();
    const { titulo, Contenido, otro } = DOCUMENTOS[tipo];

    return (
        <main className="legal">
            <header className="legal-cabeza">
                <Link to="/" className="legal-marca">
                    <img src="/logo.svg" alt="" width="40" height="40" />
                    <span>{NOMBRE}</span>
                </Link>
                <Link to="/" className="legal-volver"><ArrowLeft size={16} aria-hidden="true" /> Inicio</Link>
            </header>

            <article className="legal-documento">
                <h1>{titulo}</h1>
                <p className="legal-fecha">Última actualización: {VIGENCIA}</p>
                <Contenido correo={correo} nit={nit} />
                <footer className="legal-pie">
                    <p>¿Dudas? Escríbenos a <a href={`mailto:${correo}`}>{correo}</a>.</p>
                    <Link to={otro.ruta}>Leer también: {otro.texto}</Link>
                </footer>
            </article>
        </main>
    );
}
