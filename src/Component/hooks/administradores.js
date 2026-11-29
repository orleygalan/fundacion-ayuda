import { useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { ADMIN_IDS } from "../confgSDK/marca";

// Los principales están en el código y nadie puede quitarlos desde la aplicación.
// Los demás se guardan en la colección "administradores".
const COLECCION = "administradores";

export const esPrincipal = (uid) => ADMIN_IDS.includes(uid);

// Los datos de esta persona si fue agregada como administradora, o null. Escucha
// los cambios: los permisos aparecen o desaparecen sin tener que volver a entrar.
export function useAgregado(uid) {
    const [agregado, setAgregado] = useState(null);

    useEffect(() => {
        if (!uid || esPrincipal(uid)) return undefined;
        return onSnapshot(
            doc(db, COLECCION, uid),
            (snap) => setAgregado(snap.exists() ? { ...snap.data(), uid } : null),
            (e) => {
                console.warn("No se pudo comprobar el permiso de administrador:", e.code);
                setAgregado(null);
            },
        );
    }, [uid]);

    return uid && agregado?.uid === uid ? agregado : null;
}

export function useAdministradores() {
    const [estado, setEstado] = useState({ agregados: null, error: false });

    useEffect(() => onSnapshot(
        collection(db, COLECCION),
        (snapshot) => setEstado({ agregados: snapshot.docs.map((d) => ({ uid: d.id, ...d.data({ serverTimestamps: "estimate" }) })), error: false }),
        (e) => {
            console.warn("No se pudieron leer los administradores:", e.code);
            setEstado({ agregados: null, error: true });
        },
    ), []);

    const ids = useMemo(
        () => [...new Set([...ADMIN_IDS, ...(estado.agregados || []).map((a) => a.uid)])],
        [estado.agregados],
    );

    return { ...estado, ids };
}

// Este documento lo leen todos (para poder escribirles): no lleva el correo.
export const agregarAdministrador = (usuario, miUid) => setDoc(doc(db, COLECCION, usuario.uid), {
    nombre: usuario.nombre || "Usuario",
    foto: usuario.foto || "",
    agregadoPor: miUid,
    agregado: serverTimestamp(),
});

// Solo un principal decide quién más puede quitar administradores.
export const permitirEliminar = (uid, puedeEliminar) => updateDoc(doc(db, COLECCION, uid), { puedeEliminar });

export const quitarAdministrador = (uid) => deleteDoc(doc(db, COLECCION, uid));
