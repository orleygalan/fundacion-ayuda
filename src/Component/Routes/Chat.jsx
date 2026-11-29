import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { Search } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { db } from "../confgSDK/SDK";
import { milisegundos } from "../hooks/contenido";
import { useSesion } from "../hooks/useSesion";
import { nombreDeAdmin, usePerfilesAdmin } from "../hooks/usePerfilesAdmin";
import Pagina from "../reutilizarPartes/Pagina";
import Conversacion from "../reutilizarPartes/Conversacion";
import BuscarUsuarios from "../reutilizarPartes/BuscarUsuarios";
import EnBarra from "../reutilizarPartes/EnBarra";
import { Aviso } from "../reutilizarPartes/Estados";
import { EsqueletoLista } from "../reutilizarPartes/Esqueletos";

const miPerfil = (user) => ({ nombre: user.displayName || user.email || "Visitante", foto: user.photoURL || "" });

function Chats() {
    const { user, esAdmin } = useSesion();
    const { ids: administradores, perfiles } = usePerfilesAdmin();
    const [chats, setChats] = useState(null);
    const [seleccionado, setSeleccionado] = useState(null);
    const [creando, setCreando] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const [error, setError] = useState(null);

    // Cada quien, administrador o no, ve solo las conversaciones en las que participa.
    useEffect(() => onSnapshot(
        query(collection(db, "chats"), where("clientes", "array-contains", user.uid)),
        (snapshot) => setChats(snapshot.docs
            .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))
            .sort((a, b) => milisegundos(b.actualizado) - milisegundos(a.actualizado))),
        (e) => {
            console.error("Error al obtener los chats:", e);
            setError("No se pudieron cargar tus chats. Recarga la página.");
        },
    ), [user.uid]);

    if (!chats) return error ? <Aviso tipo="error">{error}</Aviso> : <EsqueletoLista texto="Cargando chats..." cantidad={5} />;

    const elOtro = (chat) => chat.clientes?.find((id) => id !== user.uid) || user.uid;

    const datos = (chat) => {
        const otro = elOtro(chat);
        const guardado = perfiles[otro] || chat.participantes?.[otro];
        if (administradores.includes(otro)) {
            return { titulo: guardado?.nombre || nombreDeAdmin(otro, perfiles, administradores), foto: guardado?.foto || "/logo.svg", rol: "Administrador" };
        }
        return { titulo: guardado?.nombre || chat.userName || "Visitante", foto: guardado?.foto || chat.userPhotoUrl || "/logo.svg" };
    };

    const sinChat = administradores.filter((id) => id !== user.uid && !chats.some((c) => c.clientes?.includes(id)));

    // "otro" es un administrador o, si escribe un administrador, cualquier usuario.
    const iniciarChat = async (otroUid, otro) => {
        setBuscando(false);
        const existente = chats.find((c) => c.clientes?.includes(otroUid));
        if (existente) {
            setSeleccionado(existente.id);
            return;
        }
        setCreando(true);
        setError(null);
        try {
            // El identificador siempre pone primero a quien no es el administrador que atiende.
            const [persona, admin] = otro ? [otroUid, user.uid] : [user.uid, otroUid];
            const id = `${persona}_${admin}`;
            const yo = miPerfil(user);
            const datosPersona = otro ? { nombre: otro.nombre, foto: otro.foto || "" } : yo;
            await setDoc(doc(db, "chats", id), {
                clientes: [persona, admin],
                userName: datosPersona.nombre,
                userPhotoUrl: datosPersona.foto || null,
                participantes: otro ? { [user.uid]: yo, [otroUid]: datosPersona } : { [user.uid]: yo },
                actualizado: serverTimestamp(),
            });
            setSeleccionado(id);
        } catch (e) {
            console.error("Error al crear el chat:", e);
            setError("No se pudo iniciar el chat. Intenta de nuevo.");
        } finally {
            setCreando(false);
        }
    };

    // Solo sirve para ordenar la lista: si falla, el mensaje ya quedó enviado.
    const marcarActividad = (id) => updateDoc(doc(db, "chats", id), { actualizado: serverTimestamp() })
        .catch((e) => console.warn("No se actualizó el orden del chat:", e.code));

    const actual = chats.find((c) => c.id === seleccionado);

    return (
        <div className={actual ? "chat con-seleccion" : "chat"}>
            <aside className="chat-lista">
                {error && <Aviso tipo="error">{error}</Aviso>}
                {chats.length > 0 && <p className="chat-titulo">Conversaciones</p>}
                {chats.map((chat) => {
                    const { titulo, foto, rol } = datos(chat);
                    return (
                        <button type="button" key={chat.id} className={chat.id === seleccionado ? "activo" : ""} onClick={() => setSeleccionado(chat.id)}>
                            <img src={foto} alt="" referrerPolicy="no-referrer" />
                            <span>{titulo}{rol && <small>{rol}</small>}</span>
                        </button>
                    );
                })}
                {sinChat.length > 0 && <p className="chat-titulo">Escribir a un administrador</p>}
                {sinChat.map((id) => (
                    <button type="button" key={id} disabled={creando} onClick={() => iniciarChat(id)}>
                        <img src={perfiles[id]?.foto || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                        <span>{nombreDeAdmin(id, perfiles, administradores)}<small>Administrador</small></span>
                    </button>
                ))}
                {esAdmin && !chats.length && <Aviso>Todavía no tienes conversaciones.</Aviso>}
            </aside>
            {esAdmin && (
                <EnBarra>
                    <button type="button" className="buscar-usuarios" onClick={() => setBuscando(true)} disabled={creando} aria-label="Buscar usuarios">
                        <Search size={18} aria-hidden="true" /> <span>Buscar usuarios</span>
                    </button>
                </EnBarra>
            )}
            {buscando && (
                <BuscarUsuarios miUid={user.uid} onCerrar={() => setBuscando(false)} onElegir={(u) => iniciarChat(u.uid, u)} />
            )}
            {actual ? (
                <Conversacion
                    key={actual.id}
                    ruta={`chats/${actual.id}/messages`}
                    userId={user.uid}
                    onSalir={() => setSeleccionado(null)}
                    onEnviado={() => marcarActividad(actual.id)}
                    encabezado={(
                        <>
                            <img src={datos(actual).foto} alt="" referrerPolicy="no-referrer" />
                            <strong>{datos(actual).titulo}</strong>
                        </>
                    )}
                />
            ) : (
                <div className="chat-hueco"><FontAwesomeIcon icon={faComments} /><p>Elige una conversación o un administrador para escribirle.</p></div>
            )}
        </div>
    );
}

export default function Chat() {
    return (
        <Pagina titulo="Chat" texto="Conversaciones privadas." tono="menta" icono={faComments} completa>
            <Chats />
        </Pagina>
    );
}
