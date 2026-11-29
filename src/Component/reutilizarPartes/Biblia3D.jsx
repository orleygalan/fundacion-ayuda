// Biblia en 3D hecha solo con CSS: tapas, lomo y el canto dorado de las hojas.
// Gira sola; con "reducir movimiento" queda quieta y algo de lado.
export default function Biblia3D({ className = "" }) {
    return (
        <div className={`biblia-3d ${className}`.trim()} aria-hidden="true">
            <div className="biblia-giro">
                <div className="biblia-cara biblia-frente">
                    <span className="biblia-cruz" />
                    <span className="biblia-titulo">Santa<br />Biblia</span>
                </div>
                <div className="biblia-cara biblia-atras" />
                <div className="biblia-cara biblia-lomo"><span /><span /></div>
                <div className="biblia-cara biblia-hojas biblia-derecha" />
                <div className="biblia-cara biblia-hojas biblia-arriba" />
                <div className="biblia-cara biblia-hojas biblia-abajo" />
            </div>
            <div className="biblia-sombra" />
        </div>
    );
}
