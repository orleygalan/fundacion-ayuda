import { Link } from "react-router-dom";
import { NOMBRE } from "../confgSDK/marca";

export default function Marca() {
    return (
        <Link to="/" className="marca" aria-label={NOMBRE}>
            <img src="/logo.svg" alt="" width="46" height="46" />
            <span className="marca-texto">
                <small>Ministerio</small>
                <strong>Semillas de Salvación</strong>
            </span>
        </Link>
    );
}
