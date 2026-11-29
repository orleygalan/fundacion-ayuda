import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useSesion } from "../hooks/useSesion";
import { BarraContext, BarraInicioContext } from "../hooks/useBarra";

export default function Pagina({ titulo, texto, tono, icono, completa = false, children }) {
    const { user } = useSesion();
    const { pathname, search } = useLocation();
    const [lugar, setLugar] = useState(null);
    const [inicio, setInicio] = useState(null);

    if (!user) return <Navigate to="/acceso" replace state={{ desde: pathname + search }} />;

    return (
        <div className={completa ? "pagina con-barra completa" : "pagina con-barra"}>
            <header className="barra-pagina">
                <div className="barra-inicio" ref={setInicio} />
                <span className={`barra-icono tono-${tono}`} aria-hidden="true"><FontAwesomeIcon icon={icono} /></span>
                <h1>{titulo}</h1>
                <p>{texto}</p>
                <div className="barra-extra" ref={setLugar} />
            </header>
            <BarraInicioContext.Provider value={inicio}>
                <BarraContext.Provider value={lugar}>{children}</BarraContext.Provider>
            </BarraInicioContext.Provider>
        </div>
    );
}
