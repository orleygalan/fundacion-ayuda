import { Heart, Share2 } from "lucide-react";
import { NOMBRE } from "../confgSDK/marca";

// Piezas comunes de los creadores de publicación y anuncio.

// Título del panel y quién publica: en el muro todo sale a nombre del ministerio.
export function CabezaCreador({ titulo }) {
    return (
        <header>
            <h2>{titulo}</h2>
            <div className="creador-yo">
                <img src="/logo.svg" alt="" />
                <div>
                    <strong>{NOMBRE}</strong>
                    <span>Publicas como el ministerio</span>
                </div>
            </div>
        </header>
    );
}

// Copia quieta de una tarjeta del muro, para ver cómo quedará antes de publicar.
export function TarjetaPrevia({ tipo, meGusta = false, children }) {
    return (
        <article className="tarjeta-muro tarjeta-previa">
            <header>
                <img src="/logo.svg" alt="" width="42" height="42" />
                <div>
                    <strong>{NOMBRE}</strong>
                    <span>{[tipo, "Ahora"].filter(Boolean).join(" · ")}</span>
                </div>
            </header>
            {children}
            <footer aria-hidden="true">
                {meGusta && <span><Heart size={18} /> Me gusta</span>}
                <span><Share2 size={18} /> Compartir</span>
            </footer>
        </article>
    );
}
