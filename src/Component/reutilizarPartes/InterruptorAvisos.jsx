import { useState } from "react";
import { pedirPermisoAvisos, permisoAvisos } from "../hooks/avisos";
import { guardarNotificaciones } from "../hooks/usuarios";
import { mensajeDeError } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";

// Activar o desactivar las notificaciones desde Configuración → General.
export default function InterruptorAvisos() {
    const { user, perfil } = useSesion();
    const activo = !!perfil?.notificaciones;
    const [guardando, setGuardando] = useState(false);
    const [nota, setNota] = useState(null);

    const cambiar = async () => {
        setGuardando(true);
        setNota(null);
        try {
            // El permiso se pide aquí, con el toque: los navegadores no dejan pedirlo después.
            if (!activo) {
                const permiso = await pedirPermisoAvisos();
                if (permiso === "denied") setNota("Tu navegador bloqueó las notificaciones. Verás los avisos dentro de la aplicación; para recibirlos también en el sistema, permítelas desde el candado de la barra de direcciones.");
                if (permiso === "no-soportado") setNota("Este navegador no muestra notificaciones del sistema. Verás los avisos dentro de la aplicación.");
            }
            await guardarNotificaciones(user.uid, !activo);
        } catch (e) {
            console.error("Error al guardar la preferencia:", e);
            setNota(mensajeDeError(e));
        } finally {
            setGuardando(false);
        }
    };

    const bloqueado = activo && permisoAvisos() === "denied";

    return (
        <div className="ajuste">
            <div>
                <strong>Notificaciones</strong>
                <span>Publicaciones, anuncios, historias y versículo del día.</span>
                {bloqueado && !nota && <span className="ajuste-nota">El navegador las tiene bloqueadas: solo verás los avisos dentro de la aplicación.</span>}
                {nota && <span className="ajuste-nota">{nota}</span>}
            </div>
            <button type="button" role="switch" aria-checked={activo} aria-label="Recibir notificaciones" className="interruptor" disabled={guardando} onClick={cambiar}>
                <i aria-hidden="true" />
            </button>
        </div>
    );
}
