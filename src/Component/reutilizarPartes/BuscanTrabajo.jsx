import { Link } from "react-router-dom";
import { useCurriculos } from "../hooks/curriculos";
import TarjetasEmpleo from "./TarjetasEmpleo";
import { EsqueletoRejilla } from "./Esqueletos";

// Bloque de anuncios de empleo, tomado de los currículums publicados.
export default function BuscanTrabajo() {
    const { curriculos, error } = useCurriculos();

    if (!curriculos && !error) return <EsqueletoRejilla texto="Cargando personas que buscan trabajo..." cantidad={4} alto={280} />;
    if (!curriculos?.length) return null;

    return (
        <section aria-label="Personas que buscan trabajo">
            <div className="seccion-titulo">
                <h2>Buscan trabajo</h2>
                <Link to="/curriculum" className="boton boton-claro boton-chico">Ver currículums ({curriculos.length})</Link>
            </div>
            <TarjetasEmpleo curriculos={curriculos} />
        </section>
    );
}
