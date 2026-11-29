import { Bell, X } from "lucide-react";
import { useAvisos } from "../hooks/avisos";
import { useSesion } from "../hooks/useSesion";

// Tarjetas que aparecen arriba a la derecha cuando llega contenido nuevo.
// Solo si la persona dejó activadas las notificaciones.
export default function AvisosEmergentes() {
    const { perfil } = useSesion();
    const { emergentes, cerrar, ir } = useAvisos(!!perfil?.notificaciones);

    if (!emergentes.length) return null;

    return (
        <div className="avisos" role="status" aria-live="polite">
            {emergentes.map((aviso) => (
                <div key={aviso.id} className="aviso-emergente">
                    <button type="button" className="aviso-contenido" onClick={() => ir(aviso)}>
                        <span className="aviso-icono"><Bell size={18} aria-hidden="true" /></span>
                        <span>
                            <strong>{aviso.titulo}</strong>
                            {aviso.cuerpo && <small>{aviso.cuerpo}</small>}
                        </span>
                    </button>
                    <button type="button" className="aviso-cerrar" onClick={() => cerrar(aviso.id)} aria-label="Cerrar aviso">
                        <X size={16} aria-hidden="true" />
                    </button>
                </div>
            ))}
        </div>
    );
}
