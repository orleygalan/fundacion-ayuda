import { useEffect, useState } from "react";
import { arrayRemove, arrayUnion, deleteField, doc, increment, onSnapshot, writeBatch } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { claveMeGusta, PUBLICACIONES } from "./contenido";

export function useMeGusta(user) {
    const { uid } = user;
    const [mios, setMios] = useState(null);
    const [pendientes, setPendientes] = useState([]);
    const [error, setError] = useState(false);

    useEffect(() => onSnapshot(
        doc(db, "userLikes", uid),
        (snap) => setMios(snap.data()?.photos || []),
        (e) => console.error("Error al obtener los Me gusta:", e),
    ), [uid]);

    // El lote guarda el "me gusta" y el contador juntos, o ninguno.
    const alternar = async (publicacion) => {
        const { id } = publicacion;
        if (!mios || pendientes.includes(id)) return;
        const clave = claveMeGusta(publicacion);
        const yaGusta = mios.includes(clave);
        setPendientes((p) => [...p, id]);
        setError(false);
        try {
            const guardar = (conNombre) => {
                const lote = writeBatch(db);
                lote.set(doc(db, "userLikes", uid), { photos: yaGusta ? arrayRemove(clave) : arrayUnion(clave) }, { merge: true });
                const cambios = { likesCount: increment(yaGusta ? -1 : 1) };
                // Junto al número se guarda quién fue, para poder mostrar la lista.
                if (conNombre) {
                    cambios[`gustaA.${uid}`] = yaGusta ? deleteField() : { nombre: user.displayName || user.email || "Usuario", foto: user.photoURL || "" };
                }
                lote.update(doc(db, PUBLICACIONES, id), cambios);
                return lote.commit();
            };
            // Si las reglas solo dejan cambiar el número, el "me gusta" se guarda sin nombre.
            await guardar(true).catch((e) => {
                if (e.code !== "permission-denied") throw e;
                console.warn("Las reglas no permiten guardar quién dio Me gusta.");
                return guardar(false);
            });
        } catch (e) {
            console.error("Error al actualizar el Me gusta:", e);
            setError(true);
        } finally {
            setPendientes((p) => p.filter((x) => x !== id));
        }
    };

    return {
        alternar,
        error,
        gusta: (p) => !!mios?.includes(claveMeGusta(p)),
        ocupado: (p) => !mios || pendientes.includes(p.id),
    };
}
