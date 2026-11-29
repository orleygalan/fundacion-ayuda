import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { faPeopleGroup } from "@fortawesome/free-solid-svg-icons";
import { soyMiembro, unirsePorEnlace } from "../hooks/grupos";
import { useSesion } from "../hooks/useSesion";
import Pagina from "../reutilizarPartes/Pagina";
import { EsqueletoTexto } from "../reutilizarPartes/Esqueletos";

function Unirse() {
    const { grupo, codigo } = useParams();
    const [parametros] = useSearchParams();
    const { user } = useSesion();
    const navegar = useNavigate();
    const [revisando, setRevisando] = useState(true);
    const [uniendo, setUniendo] = useState(false);
    const [error, setError] = useState(null);
    const nombre = parametros.get("n") || "este grupo";

    const abrir = () => navegar("/grupos", { replace: true, state: { seleccionado: grupo } });

    // Quien ya es miembro pasa directo al grupo.
    useEffect(() => {
        let vigente = true;
        soyMiembro(grupo, user.uid).then((miembro) => {
            if (!vigente) return;
            if (miembro) navegar("/grupos", { replace: true, state: { seleccionado: grupo } });
            else setRevisando(false);
        });
        return () => { vigente = false; };
    }, [grupo, user.uid, navegar]);

    const unirme = async () => {
        setUniendo(true);
        setError(null);
        try {
            await unirsePorEnlace(grupo, codigo, user);
            abrir();
        } catch (e) {
            console.error("Error al unirse al grupo:", e);
            setError(e.code === "permission-denied" || e.code === "not-found"
                ? "Este enlace ya no sirve. Pide uno nuevo a un miembro del grupo."
                : "No se pudo completar. Revisa tu conexión e intenta de nuevo.");
            setUniendo(false);
        }
    };

    if (revisando) return <EsqueletoTexto texto="Revisando la invitación..." />;

    return (
        <section className="bloque invitacion-enlace">
            <h2>Te invitaron a “{nombre}”</h2>
            <p>Al unirte podrás ver el grupo y escribir en su chat.</p>
            {error && <p className="mensaje-error" role="alert">{error}</p>}
            <button type="button" className="boton" onClick={unirme} disabled={uniendo}>{uniendo ? "Uniéndote..." : "Unirme al grupo"}</button>
        </section>
    );
}

export default function Invitacion() {
    return (
        <Pagina titulo="Invitación" texto="Un miembro te compartió este enlace." tono="lila" icono={faPeopleGroup}>
            <Unirse />
        </Pagina>
    );
}
