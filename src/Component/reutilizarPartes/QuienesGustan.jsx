import { useState } from "react";
import { Heart } from "lucide-react";
import Modal from "./Modal";

// Los "me gusta" anteriores a esta función solo tienen el número, sin nombre.
export default function QuienesGustan({ publicacion, miUid }) {
    const [abierto, setAbierto] = useState(false);
    const total = Math.max(0, publicacion.likesCount || 0);
    const personas = Object.entries(publicacion.gustaA || {})
        .map(([uid, p]) => ({ uid, ...p }))
        .sort((a, b) => (b.uid === miUid) - (a.uid === miUid) || a.nombre.localeCompare(b.nombre));

    if (!total && !personas.length) return null;

    const sinNombre = Math.max(0, total - personas.length);
    const nombres = personas.slice(0, 2).map((p) => (p.uid === miUid ? "Tú" : p.nombre));
    const resto = Math.max(total, personas.length) - nombres.length;
    let resumen = String(total);
    if (nombres.length) resumen = resto > 0 ? `${nombres.join(", ")} y ${resto} más` : nombres.join(" y ");

    return (
        <>
            <button type="button" className="muro-cuenta" onClick={() => setAbierto(true)} aria-label={`Ver a quién le gusta: ${resumen}`}>
                <span><Heart size={12} aria-hidden="true" fill="currentColor" /></span> {resumen}
            </button>
            {abierto && (
                <Modal titulo="Me gusta" onCerrar={() => setAbierto(false)}>
                    <h2>Me gusta ({Math.max(total, personas.length)})</h2>
                    <ul className="miembros">
                        {personas.map((p) => (
                            <li key={p.uid}>
                                <img src={p.foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                                <span>{p.nombre}</span>
                                {p.uid === miUid && <small>Tú</small>}
                            </li>
                        ))}
                    </ul>
                    {sinNombre > 0 && (
                        <p>{sinNombre === 1 ? "1 Me gusta anterior no guardó el nombre." : `${sinNombre} Me gusta anteriores no guardaron el nombre.`}</p>
                    )}
                </Modal>
            )}
        </>
    );
}
