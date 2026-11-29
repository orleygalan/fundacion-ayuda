import { useState } from "react";
import { useLocation } from "react-router-dom";
import { faPeopleGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Plus, Users } from "lucide-react";
import { aceptarInvitacion, correoDe, crearGrupo, rechazarInvitacion, useInvitaciones, useMisGrupos } from "../hooks/grupos";
import { mensajeDeError } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Pagina from "../reutilizarPartes/Pagina";
import Modal from "../reutilizarPartes/Modal";
import Confirmar from "../reutilizarPartes/Confirmar";
import Conversacion from "../reutilizarPartes/Conversacion";
import MiembrosGrupo from "../reutilizarPartes/MiembrosGrupo";
import { Aviso } from "../reutilizarPartes/Estados";
import { EsqueletoLista } from "../reutilizarPartes/Esqueletos";

const iniciales = (nombre) => nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

function NuevoGrupo({ onCreado, onCerrar }) {
    const { user } = useSesion();
    const [datos, setDatos] = useState({ nombre: "", iglesia: "", descripcion: "" });
    const [creando, setCreando] = useState(false);
    const [error, setError] = useState(null);

    const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

    const enviar = async (e) => {
        e.preventDefault();
        if (!datos.nombre.trim()) return;
        setCreando(true);
        setError(null);
        try {
            const id = await crearGrupo(user, {
                nombre: datos.nombre.trim(), iglesia: datos.iglesia.trim(), descripcion: datos.descripcion.trim(),
            });
            onCreado(id);
        } catch (err) {
            console.error("Error al crear el grupo:", err);
            setError(mensajeDeError(err));
            setCreando(false);
        }
    };

    return (
        <Modal titulo="Crear grupo" onCerrar={() => { if (!creando) onCerrar(); }}>
            <h2>Crear grupo</h2>
            <form className="editor" onSubmit={enviar}>
                <label>
                    Nombre del grupo
                    <input className="campo" name="nombre" maxLength="60" value={datos.nombre} onChange={cambiar} required />
                </label>
                <label>
                    Iglesia o iglesias
                    <input className="campo" name="iglesia" maxLength="100" value={datos.iglesia} onChange={cambiar} />
                </label>
                <label>
                    Descripción
                    <textarea className="campo" name="descripcion" rows="3" maxLength="300" value={datos.descripcion} onChange={cambiar} />
                </label>
                {error && <p className="mensaje-error" role="alert">{error}</p>}
                <button type="submit" className="boton" disabled={creando || !datos.nombre.trim()}>{creando ? "Creando..." : "Crear grupo"}</button>
            </form>
        </Modal>
    );
}

function Invitaciones() {
    const { user } = useSesion();
    const { grupos } = useInvitaciones(correoDe(user));
    const [rechazando, setRechazando] = useState(null);
    const [error, setError] = useState(null);

    if (!grupos?.length) return null;

    const aceptar = async (grupo) => {
        setError(null);
        try {
            await aceptarInvitacion(grupo, user);
        } catch (err) {
            console.error(err);
            setError(mensajeDeError(err));
        }
    };

    return (
        <section className="invitaciones tono-sol">
            <h2>Te invitaron</h2>
            {error && <p className="mensaje-error" role="alert">{error}</p>}
            <ul>
                {grupos.map((grupo) => (
                    <li key={grupo.id}>
                        <div>
                            <strong>{grupo.nombre}</strong>
                            <span>{grupo.iglesia}</span>
                        </div>
                        <button type="button" className="boton boton-chico" onClick={() => aceptar(grupo)}>Aceptar</button>
                        <button type="button" className="boton boton-claro boton-chico" onClick={() => setRechazando(grupo)}>Rechazar</button>
                    </li>
                ))}
            </ul>
            {rechazando && (
                <Confirmar
                    titulo="Rechazar invitación"
                    mensaje={`No entrarás a “${rechazando.nombre}”.`}
                    textoAccion="Rechazar"
                    accion={() => rechazarInvitacion(rechazando, user)}
                    onCerrar={() => setRechazando(null)}
                />
            )}
        </section>
    );
}

// Solo los administradores crean grupos; los miembros entran por invitación y pueden invitar a otros.
function MisGrupos() {
    const { user, esAdmin } = useSesion();
    const { grupos, error } = useMisGrupos(user.uid);
    const { state } = useLocation();
    const [seleccionado, setSeleccionado] = useState(state?.seleccionado || null);
    const [creando, setCreando] = useState(false);
    const [verMiembros, setVerMiembros] = useState(false);

    if (error) return <Aviso tipo="error">Los grupos no están disponibles todavía: falta dar permiso en las reglas de Firebase.</Aviso>;
    if (!grupos) return <EsqueletoLista texto="Cargando grupos..." cantidad={5} />;

    const actual = grupos.find((g) => g.id === seleccionado);

    return (
        <div className={actual ? "chat con-seleccion" : "chat"}>
            <aside className="chat-lista">
                {grupos.map((grupo) => (
                    <button type="button" key={grupo.id} className={grupo.id === seleccionado ? "activo" : ""} onClick={() => setSeleccionado(grupo.id)}>
                        <span className="grupo-sigla" aria-hidden="true">{iniciales(grupo.nombre)}</span>
                        <span>{grupo.nombre}<small>{grupo.iglesia || `${grupo.miembros.length} miembros`}</small></span>
                    </button>
                ))}
                {!grupos.length && (
                    <Aviso>{esAdmin ? "Todavía no estás en ningún grupo. Crea el primero." : "Todavía no estás en ningún grupo. Pide a un administrador o a un miembro que te invite."}</Aviso>
                )}
            </aside>
            {actual ? (
                <Conversacion
                    key={actual.id}
                    ruta={`grupos/${actual.id}/mensajes`}
                    userId={user.uid}
                    autor={{ nombre: user.displayName || user.email || "Miembro" }}
                    onSalir={() => setSeleccionado(null)}
                    encabezado={(
                        <>
                            <span className="grupo-sigla" aria-hidden="true">{iniciales(actual.nombre)}</span>
                            <strong>{actual.nombre}</strong>
                        </>
                    )}
                    acciones={(
                        <button type="button" className="boton boton-chico" onClick={() => setVerMiembros(true)}>
                            <Users size={16} aria-hidden="true" /> Miembros
                        </button>
                    )}
                />
            ) : (
                <div className="chat-hueco"><FontAwesomeIcon icon={faPeopleGroup} /><p>{esAdmin ? "Elige un grupo o crea uno nuevo." : "Elige un grupo para conversar e invitar a otras personas."}</p></div>
            )}
            {/* Abajo a la derecha. Con un chat abierto se oculta para no tapar la caja de escribir. */}
            {esAdmin && !actual && (
                <button type="button" className="boton-flotante" onClick={() => setCreando(true)}>
                    <Plus size={20} aria-hidden="true" /> Crear grupo
                </button>
            )}
            {esAdmin && creando && <NuevoGrupo onCerrar={() => setCreando(false)} onCreado={(id) => { setCreando(false); setSeleccionado(id); }} />}
            {verMiembros && actual && <MiembrosGrupo grupo={actual} uid={user.uid} onCerrar={() => setVerMiembros(false)} />}
        </div>
    );
}

export default function Grupos() {
    return (
        <Pagina titulo="Grupos" texto="Conecta con otras iglesias. Se entra con invitación por enlace o por correo." tono="lila" icono={faPeopleGroup} completa>
            <Invitaciones />
            <MisGrupos />
        </Pagina>
    );
}
