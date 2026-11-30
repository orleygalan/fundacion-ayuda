import { useState } from "react";
import { createPortal } from "react-dom";
import { faFacebookF, faTelegram, faWhatsapp, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faEllipsis, faEnvelope, faLink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Share2 } from "lucide-react";
import { NOMBRE, origenPublico } from "../confgSDK/marca";
import Modal from "./Modal";

const c = encodeURIComponent;

const destinos = (texto, url) => [
    { nombre: "WhatsApp", icono: faWhatsapp, color: "#128c4b", href: `https://wa.me/?text=${c(`${texto}\n\n${url}`)}` },
    { nombre: "Facebook", icono: faFacebookF, color: "#1257b0", href: `https://www.facebook.com/sharer/sharer.php?u=${c(url)}` },
    { nombre: "Telegram", icono: faTelegram, color: "#1b7fb8", href: `https://t.me/share/url?url=${c(url)}&text=${c(texto)}` },
    { nombre: "X", icono: faXTwitter, color: "#14171a", href: `https://twitter.com/intent/tweet?text=${c(texto.slice(0, 200))}&url=${c(url)}` },
    { nombre: "Correo", icono: faEnvelope, color: "#a8101f", href: `mailto:?subject=${c(NOMBRE)}&body=${c(`${texto}\n\n${url}`)}` },
];

// "url" es el archivo compartido; si no hay, se comparte el enlace de la página.
// "alCompartir" avisa cuando la persona eligió a dónde enviarlo (para contar compartidos).
export default function Compartir({ texto, url, className, soloIcono = false, alCompartir }) {
    const [abierto, setAbierto] = useState(false);
    const [copiado, setCopiado] = useState(null);

    const enlace = url || origenPublico();
    const mensaje = [texto, NOMBRE].filter(Boolean).join("\n\n");

    // El menú del dispositivo ofrece todas las aplicaciones instaladas.
    const masApps = async () => {
        try {
            await navigator.share({ title: NOMBRE, text: mensaje, url: enlace });
            alCompartir?.();
            setAbierto(false);
        } catch (e) {
            if (e.name !== "AbortError") console.warn("No se pudo compartir:", e);
        }
    };

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(`${mensaje}\n\n${enlace}`);
            alCompartir?.();
            setCopiado({ ok: true, texto: "Copiado. Pégalo en la aplicación que quieras." });
        } catch {
            setCopiado({ ok: false, texto: "Tu navegador no permitió copiar." });
        }
    };

    return (
        <>
            <button
                type="button"
                className={className}
                aria-label={soloIcono ? "Compartir" : undefined}
                title={soloIcono ? "Compartir" : undefined}
                onClick={() => { setCopiado(null); setAbierto(true); }}
            >
                <Share2 size={18} aria-hidden="true" /> {!soloIcono && "Compartir"}
            </button>
            {/* Fuera de la tarjeta, para que no herede sus estilos. */}
            {abierto && createPortal(
                <Modal titulo="Compartir" onCerrar={() => setAbierto(false)}>
                    <h2>Compartir</h2>
                    <div className="destinos">
                        {destinos(mensaje, enlace).map((d) => (
                            <a key={d.nombre} href={d.href} target="_blank" rel="noreferrer" onClick={() => alCompartir?.()}>
                                <span style={{ background: d.color }}><FontAwesomeIcon icon={d.icono} /></span>
                                {d.nombre}
                            </a>
                        ))}
                        <button type="button" onClick={copiar}>
                            <span style={{ background: "#4a5f56" }}><FontAwesomeIcon icon={faLink} /></span>
                            Copiar
                        </button>
                        {typeof navigator.share === "function" && (
                            <button type="button" onClick={masApps}>
                                <span style={{ background: "#6b2fa0" }}><FontAwesomeIcon icon={faEllipsis} /></span>
                                Más apps
                            </button>
                        )}
                    </div>
                    {copiado && <p className={copiado.ok ? "mensaje-listo" : "mensaje-error"} role="status">{copiado.texto}</p>}
                </Modal>,
                document.body,
            )}
        </>
    );
}
