import { faBullhorn } from "@fortawesome/free-solid-svg-icons";
import Pagina from "../reutilizarPartes/Pagina";
import Cartelera from "../reutilizarPartes/Cartelera";
import BuscanTrabajo from "../reutilizarPartes/BuscanTrabajo";

export default function AnuncioBiblicos() {
    return (
        <Pagina titulo="Anuncios" texto="Mensajes, avisos y personas que buscan trabajo." tono="coral" icono={faBullhorn}>
            <div className="columna-anuncios">
                <Cartelera />
                <BuscanTrabajo />
            </div>
        </Pagina>
    );
}
