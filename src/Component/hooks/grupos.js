import { useEffect, useState } from "react";
import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getDoc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { db } from "../confgSDK/SDK";
import { origenPublico } from "../confgSDK/marca";

const COLECCION = "grupos";

export const correoDe = (user) => user.email?.trim().toLowerCase() || "";

const perfil = (user) => ({ nombre: user.displayName || user.email || "Miembro", foto: user.photoURL || "" });

// Grupos donde "campo" contiene "valor": mis grupos o mis invitaciones.
function useConsulta(campo, valor) {
    const [estado, setEstado] = useState({ grupos: null, error: false });

    useEffect(() => {
        if (!valor) {
            setEstado({ grupos: [], error: false });
            return undefined;
        }
        return onSnapshot(
            query(collection(db, COLECCION), where(campo, "array-contains", valor)),
            (snapshot) => setEstado({
                grupos: snapshot.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "")),
                error: false,
            }),
            (e) => {
                console.warn("No se pudieron leer los grupos:", e.code);
                setEstado({ grupos: null, error: true });
            },
        );
    }, [campo, valor]);

    return estado;
}

export const useMisGrupos = (uid) => useConsulta("miembros", uid);
export const useInvitaciones = (correo) => useConsulta("invitados", correo);

export async function crearGrupo(user, { nombre, iglesia, descripcion }) {
    const nuevo = await addDoc(collection(db, COLECCION), {
        nombre,
        iglesia,
        descripcion,
        creadorUid: user.uid,
        codigo: uuidv4(),
        miembros: [user.uid],
        invitados: [],
        nombres: { [user.uid]: perfil(user) },
        creado: serverTimestamp(),
    });
    return nuevo.id;
}

const referencia = (grupo) => doc(db, COLECCION, grupo.id);

export const invitar = (grupo, correo) => updateDoc(referencia(grupo), { invitados: arrayUnion(correo) });
export const cancelarInvitacion = (grupo, correo) => updateDoc(referencia(grupo), { invitados: arrayRemove(correo) });

export const aceptarInvitacion = (grupo, user) => updateDoc(referencia(grupo), {
    miembros: arrayUnion(user.uid),
    invitados: arrayRemove(correoDe(user)),
    [`nombres.${user.uid}`]: perfil(user),
});

export const rechazarInvitacion = (grupo, user) => cancelarInvitacion(grupo, correoDe(user));
export const salirDelGrupo = (grupo, uid) => updateDoc(referencia(grupo), { miembros: arrayRemove(uid) });
export const eliminarGrupo = (grupo) => deleteDoc(referencia(grupo));

export const cambiarEnlace = (grupo) => updateDoc(referencia(grupo), { codigo: uuidv4() });

// El nombre viaja en el enlace solo para mostrarlo antes de unirse.
export const enlaceDeInvitacion = (grupo) =>
    `${origenPublico()}/invitacion/${grupo.id}/${grupo.codigo}?n=${encodeURIComponent(grupo.nombre)}`;

// Quien no es miembro no puede leer el grupo: la lectura falla y eso basta.
export const soyMiembro = (id, uid) => getDoc(doc(db, COLECCION, id))
    .then((d) => !!d.data()?.miembros?.includes(uid))
    .catch(() => false);

// Las reglas comparan el código con el del grupo y exigen que "momento" sea de ahora.
export const unirsePorEnlace = (id, codigo, user) => updateDoc(doc(db, COLECCION, id), {
    miembros: arrayUnion(user.uid),
    invitados: arrayRemove(correoDe(user)),
    [`nombres.${user.uid}`]: perfil(user),
    ultimoIngreso: { uid: user.uid, codigo, momento: serverTimestamp() },
});
