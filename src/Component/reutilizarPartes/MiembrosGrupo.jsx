import { useState } from "react";
import { X } from "lucide-react";
import { cancelarInvitacion, eliminarGrupo, salirDelGrupo } from "../hooks/grupos";
import Modal from "./Modal";
import Confirmar from "./Confirmar";
import InvitarGrupo from "./InvitarGrupo";

export default function MiembrosGrupo({ grupo, uid, onCerrar }) {
    const [confirmacion, setConfirmacion] = useState(null);
    const soyCreador = grupo.creadorUid === uid;

    return (
        <>
            <Modal titulo="Miembros del grupo" onCerrar={onCerrar}>
                <h2>{grupo.nombre}</h2>
                {grupo.descripcion && <p>{grupo.descripcion}</p>}

                <InvitarGrupo grupo={grupo} />

                <h3>Miembros ({grupo.miembros.length})</h3>
                <ul className="miembros">
                    {grupo.miembros.map((id) => (
                        <li key={id}>
                            <img src={grupo.nombres?.[id]?.foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                            <span>{grupo.nombres?.[id]?.nombre || "Miembro"}</span>
                            {id === grupo.creadorUid && <small>Creador</small>}
                        </li>
                    ))}
                </ul>

                {grupo.invitados?.length > 0 && (
                    <>
                        <h3>Invitaciones pendientes</h3>
                        <ul className="miembros">
                            {grupo.invitados.map((pendiente) => (
                                <li key={pendiente}>
                                    <span>{pendiente}</span>
                                    <button
                                        type="button"
                                        className="boton-icono peligro"
                                        aria-label={`Cancelar la invitación de ${pendiente}`}
                                        onClick={() => setConfirmacion({
                                            titulo: "Cancelar invitación",
                                            mensaje: `${pendiente} ya no podrá unirse al grupo.`,
                                            textoAccion: "Cancelar invitación",
                                            accion: () => cancelarInvitacion(grupo, pendiente),
                                        })}
                                    >
                                        <X size={18} aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                {soyCreador ? (
                    <button
                        type="button"
                        className="boton boton-peligro"
                        onClick={() => setConfirmacion({
                            titulo: "Eliminar grupo",
                            mensaje: "El grupo se borra para todos sus miembros y no se puede recuperar.",
                            accion: () => eliminarGrupo(grupo),
                        })}
                    >
                        Eliminar grupo
                    </button>
                ) : (
                    <button
                        type="button"
                        className="boton boton-claro"
                        onClick={() => setConfirmacion({
                            titulo: "Salir del grupo",
                            mensaje: "Para volver necesitarás una nueva invitación.",
                            textoAccion: "Salir",
                            accion: () => salirDelGrupo(grupo, uid),
                        })}
                    >
                        Salir del grupo
                    </button>
                )}
            </Modal>
            {confirmacion && <Confirmar {...confirmacion} onCerrar={() => setConfirmacion(null)} />}
        </>
    );
}
