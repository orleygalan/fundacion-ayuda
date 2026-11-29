import { useState } from "react";
import { Crown, Search, ShieldCheck, Trash2, UserMinus, UserPlus } from "lucide-react";
import { agregarAdministrador, esPrincipal, permitirEliminar, quitarAdministrador } from "../hooks/administradores";
import { nombreDeAdmin, usePerfilesAdmin } from "../hooks/usePerfilesAdmin";
import { coincide, useUsuarios } from "../hooks/usuarios";
import { useSesion } from "../hooks/useSesion";
import Confirmar from "./Confirmar";
import { Aviso } from "./Estados";
import { EsqueletoLista } from "./Esqueletos";

const SUGERIDOS = 5;

function Persona({ foto, nombre, correo, children }) {
    return (
        <>
            <img src={foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
            <div className="persona-datos">
                <strong>{nombre}</strong>
                {correo && <span>{correo}</span>}
                {children}
            </div>
        </>
    );
}

function Agregar({ candidatos, onElegir }) {
    const [busqueda, setBusqueda] = useState("");
    const encontrados = candidatos.filter((u) => coincide(u, busqueda.trim()));

    return (
        <section className="admin-agregar">
            <h3><UserPlus size={20} aria-hidden="true" /> Agregar administrador</h3>
            <p>Elige entre las personas que ya iniciaron sesión en la aplicación.</p>
            <label className="admin-buscar">
                <Search size={18} aria-hidden="true" />
                <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, apellido o correo" aria-label="Buscar personas" />
            </label>
            {!encontrados.length && <Aviso>{busqueda.trim() ? "Nadie coincide con la búsqueda." : "No hay más personas registradas."}</Aviso>}
            <ul className="admin-candidatos">
                {encontrados.slice(0, SUGERIDOS).map((u) => (
                    <li key={u.uid}>
                        <Persona {...u} />
                        <button type="button" className="boton boton-chico" onClick={() => onElegir(u)} aria-label={`Agregar a ${u.nombre}`}>Agregar</button>
                    </li>
                ))}
            </ul>
            {encontrados.length > SUGERIDOS && <p>Hay {encontrados.length - SUGERIDOS} personas más. Escribe para encontrarlas.</p>}
        </section>
    );
}

export default function Administradores() {
    const { user, esPrincipal: soyPrincipal, puedeEliminarAdmins } = useSesion();
    const { ids, perfiles, agregados, error } = usePerfilesAdmin();
    const registrados = useUsuarios(true);
    const [porAgregar, setPorAgregar] = useState(null);
    const [porQuitar, setPorQuitar] = useState(null);
    const [porPermitir, setPorPermitir] = useState(null);

    if ((!agregados && !error) || (!registrados.usuarios && !registrados.error)) {
        return <EsqueletoLista texto="Cargando administradores..." cantidad={4} />;
    }

    const usuarios = Object.fromEntries((registrados.usuarios || []).map((u) => [u.uid, u]));
    const equipo = ids.map((uid) => ({
        uid,
        puedeEliminar: agregados?.find((a) => a.uid === uid)?.puedeEliminar === true,
        nombre: usuarios[uid]?.nombre || nombreDeAdmin(uid, perfiles, ids),
        correo: usuarios[uid]?.correo || (uid === user.uid ? user.email : ""),
        foto: usuarios[uid]?.foto || perfiles[uid]?.foto,
        principal: esPrincipal(uid),
        desde: agregados?.find((a) => a.uid === uid)?.agregado?.toDate?.(),
    }));
    const candidatos = (registrados.usuarios || []).filter((u) => !ids.includes(u.uid));

    return (
        <>
            {error && <Aviso tipo="error">No se pudo leer la lista de administradores: falta dar permiso en las reglas de Firebase.</Aviso>}

            <div className="admin-resumen">
                <div className="admin-caras" aria-hidden="true">
                    {equipo.slice(0, 5).map((a) => <img key={a.uid} src={a.foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />)}
                </div>
                <p><strong>{equipo.length}</strong> {equipo.length === 1 ? "persona administra" : "personas administran"} el ministerio</p>
            </div>

            {!soyPrincipal && (
                <Aviso>
                    {puedeEliminarAdmins
                        ? "Tienes permiso para quitar administradores. Solo un principal puede agregarlos."
                        : "Solo un administrador principal puede agregar administradores y dar permiso para quitarlos."}
                </Aviso>
            )}
            {soyPrincipal && registrados.error && <Aviso tipo="error">No se pudo cargar la lista de usuarios: falta dar permiso en las reglas de Firebase.</Aviso>}
            {soyPrincipal && registrados.usuarios && !error && <Agregar candidatos={candidatos} onElegir={setPorAgregar} />}

            <h3>Equipo actual</h3>
            <ul className="admin-equipo">
                {equipo.map((a) => (
                    <li key={a.uid} className={a.principal ? "principal" : undefined}>
                        <Persona {...a}>
                            <div className="admin-marcas">
                                <small className={a.principal ? "tono-sol" : "tono-cielo"}>
                                    {a.principal ? <Crown size={13} aria-hidden="true" /> : <ShieldCheck size={13} aria-hidden="true" />}
                                    {a.principal ? "Principal" : "Administrador"}
                                </small>
                                {a.uid === user.uid && <small className="tono-lima">Tú</small>}
                                {a.puedeEliminar && !soyPrincipal && <small className="tono-coral"><Trash2 size={13} aria-hidden="true" />Puede eliminar</small>}
                                {a.desde && <span>Desde el {a.desde.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })}</span>}
                            </div>
                        </Persona>
                        {/* A un principal no lo quita nadie, y nadie se quita a sí mismo. */}
                        {puedeEliminarAdmins && !a.principal && a.uid !== user.uid && (
                            <button type="button" className="admin-quitar" onClick={() => setPorQuitar(a)} aria-label={`Quitar a ${a.nombre}`} title="Quitar">
                                <UserMinus size={18} aria-hidden="true" />
                            </button>
                        )}
                        {soyPrincipal && !a.principal && (
                            <button type="button" role="switch" aria-checked={a.puedeEliminar} className="admin-permiso" onClick={() => setPorPermitir(a)}>
                                <span>Puede eliminar administradores</span>
                                <i aria-hidden="true" />
                            </button>
                        )}
                    </li>
                ))}
            </ul>

            {porAgregar && (
                <Confirmar
                    titulo="Agregar administrador"
                    mensaje={`${porAgregar.nombre} podrá publicar, editar y eliminar contenido, cambiar la configuración y ver la lista de usuarios.`}
                    textoAccion="Agregar"
                    peligro={false}
                    accion={() => agregarAdministrador(porAgregar, user.uid)}
                    onCerrar={() => setPorAgregar(null)}
                />
            )}
            {porPermitir && (
                <Confirmar
                    titulo={porPermitir.puedeEliminar ? "Retirar permiso" : "Dar permiso para eliminar"}
                    mensaje={porPermitir.puedeEliminar
                        ? `${porPermitir.nombre} ya no podrá quitar administradores.`
                        : `${porPermitir.nombre} podrá quitar a otros administradores, menos a los principales.`}
                    textoAccion={porPermitir.puedeEliminar ? "Retirar" : "Dar permiso"}
                    peligro={porPermitir.puedeEliminar}
                    accion={() => permitirEliminar(porPermitir.uid, !porPermitir.puedeEliminar)}
                    onCerrar={() => setPorPermitir(null)}
                />
            )}
            {porQuitar && (
                <Confirmar
                    titulo="Quitar administrador"
                    mensaje={`${porQuitar.nombre} dejará de administrar y quedará como un usuario normal.`}
                    textoAccion="Quitar"
                    accion={() => quitarAdministrador(porQuitar.uid)}
                    onCerrar={() => setPorQuitar(null)}
                />
            )}
        </>
    );
}
