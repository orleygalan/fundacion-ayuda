import { useEffect, useState } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { NOMBRE } from "../confgSDK/marca";
import { cambiarEnlace, enlaceDeInvitacion, invitar } from "../hooks/grupos";
import { mensajeDeError } from "../hooks/tiempo";
import Confirmar from "./Confirmar";

export default function InvitarGrupo({ grupo }) {
    const [correo, setCorreo] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [invitado, setInvitado] = useState(null);
    const [copiado, setCopiado] = useState(false);
    const [cambiando, setCambiando] = useState(false);
    const [error, setError] = useState(null);

    const enlace = grupo.codigo ? enlaceDeInvitacion(grupo) : "";
    const mensaje = `Te invito al grupo “${grupo.nombre}” de ${NOMBRE}. Regístrate o inicia sesión y únete aquí: ${enlace}`;
    const porCorreo = (para) => `mailto:${para}?subject=${encodeURIComponent(`Invitación al grupo ${grupo.nombre}`)}&body=${encodeURIComponent(mensaje)}`;

    // Los grupos creados antes de los enlaces reciben el suyo al abrir esta ventana.
    useEffect(() => {
        if (grupo.codigo) return;
        cambiarEnlace(grupo).catch((e) => {
            console.error(e);
            setError(mensajeDeError(e));
        });
    }, [grupo]);

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(enlace);
            setCopiado(true);
        } catch {
            setError("No se pudo copiar. Selecciona el enlace y cópialo a mano.");
        }
    };

    const enviar = async (e) => {
        e.preventDefault();
        const limpio = correo.trim().toLowerCase();
        setError(null);
        setEnviando(true);
        try {
            await invitar(grupo, limpio);
            setInvitado(limpio);
            setCorreo("");
        } catch (err) {
            console.error(err);
            setError(mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="editor">
            <h3>Invitar por enlace</h3>
            <label>
                Enlace de invitación
                <input className="campo" readOnly value={enlace || "Creando enlace..."} onFocus={(e) => e.target.select()} />
            </label>
            <div className="acciones">
                <button type="button" className="boton boton-chico" onClick={copiar} disabled={!enlace}>
                    <Copy size={16} aria-hidden="true" /> {copiado ? "Copiado" : "Copiar enlace"}
                </button>
                {enlace && (
                    <a className="boton boton-claro boton-chico" href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">
                        <MessageCircle size={16} aria-hidden="true" /> WhatsApp
                    </a>
                )}
                <button type="button" className="boton boton-claro boton-chico" onClick={() => setCambiando(true)} disabled={!enlace}>Cambiar enlace</button>
            </div>

            <h3>Invitar por correo</h3>
            <form className="editor" onSubmit={enviar}>
                <label>
                    Correo de la persona
                    <input className="campo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="correo@ejemplo.com" required />
                </label>
                <button type="submit" className="boton" disabled={enviando}>{enviando ? "Invitando..." : "Invitar"}</button>
            </form>
            {invitado && (
                <p className="mensaje-listo" role="status">
                    {invitado} verá la invitación al entrar. <a href={porCorreo(invitado)}><Mail size={14} aria-hidden="true" /> Enviarle el correo</a>
                </p>
            )}
            {error && <p className="mensaje-error" role="alert">{error}</p>}
            {cambiando && (
                <Confirmar
                    titulo="Cambiar enlace"
                    mensaje="El enlace actual dejará de funcionar para quien aún no se haya unido."
                    textoAccion="Cambiar"
                    accion={async () => { await cambiarEnlace(grupo); setCopiado(false); }}
                    onCerrar={() => setCambiando(false)}
                />
            )}
        </div>
    );
}
