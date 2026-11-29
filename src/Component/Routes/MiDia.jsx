import Historias from "../reutilizarPartes/Historias";
import CrearContenido from "../reutilizarPartes/CrearContenido";
import VersiculoDelDia from "../reutilizarPartes/VersiculoDelDia";
import Muro from "../reutilizarPartes/Muro";

export default function MiDia() {
    return (
        <div className="pagina inicio">
            <Historias />
            <CrearContenido />
            <VersiculoDelDia />
            <Muro />
        </div>
    );
}
