import { useState } from "react";
import { coincide, useUsuarios } from "../hooks/usuarios";
import Modal from "./Modal";
import { Aviso } from "./Estados";
import { EsqueletoLista } from "./Esqueletos";

const MAXIMO = 50;

export default function BuscarUsuarios({ miUid, onElegir, onCerrar }) {
    const { usuarios, error } = useUsuarios(true);
    const [busqueda, setBusqueda] = useState("");

    const buscado = busqueda.trim();
    const encontrados = (usuarios || []).filter((u) => u.uid !== miUid && coincide(u, buscado));

    return (
        <Modal titulo="Escribir a un usuario" onCerrar={onCerrar}>
            <h2>Escribir a un usuario</h2>
            <input className="campo" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, apellido o correo" aria-label="Buscar usuarios" />
            {error && <Aviso tipo="error">No se pudo cargar la lista de usuarios: falta dar permiso en las reglas de Firebase.</Aviso>}
            {!usuarios && !error && <EsqueletoLista texto="Cargando usuarios..." />}
            {usuarios && !encontrados.length && <Aviso>{buscado ? "Nadie coincide con la búsqueda." : "Todavía no hay otros usuarios registrados."}</Aviso>}
            <ul className="resultados">
                {encontrados.slice(0, MAXIMO).map((u) => (
                    <li key={u.uid}>
                        <button type="button" onClick={() => onElegir(u)}>
                            <img src={u.foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                            <span>{u.nombre}<small>{u.correo}</small></span>
                        </button>
                    </li>
                ))}
            </ul>
            {encontrados.length > MAXIMO && <p>Hay {encontrados.length} resultados. Escribe más para acotar.</p>}
        </Modal>
    );
}
