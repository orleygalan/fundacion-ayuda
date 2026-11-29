import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getCountFromServer, getDocs, onSnapshot, orderBy, query, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { PUBLICACIONES } from "./contenido";
import { useSesion } from "./useSesion";

// Cada publicación guarda en subcolecciones propias:
//   comentarios/{id}   un documento por comentario.
//   compartidos/{uid}  un documento por persona que la compartió (cuenta personas, no veces).
const COMENTARIOS = "comentarios";
const COMPARTIDOS = "compartidos";
export const MAXIMO_COMENTARIO = 1000;

const sub = (publicacionId, nombre) => collection(db, PUBLICACIONES, publicacionId, nombre);

const plural = (n, uno, varios) => (n === 1 ? `1 ${uno}` : `${n} ${varios}`);
export const textoComentarios = (n) => plural(n, "comentario", "comentarios");
export const textoPersonas = (n) => plural(n, "persona", "personas");
export const textoCompartidos = (n) => plural(n, "compartido", "compartidos");

// Solo el número, para la tarjeta del muro. Es una consulta de conteo: no descarga
// los documentos ni queda escuchando (se vuelve a pedir cuando cambia "version").
function useConteo(publicacionId, nombre, version) {
    const [total, setTotal] = useState(null);

    useEffect(() => {
        let vigente = true;
        getCountFromServer(sub(publicacionId, nombre))
            .then((snap) => { if (vigente) setTotal(snap.data().count); })
            .catch((e) => console.warn(`No se pudo contar ${nombre}:`, e.code));
        return () => { vigente = false; };
    }, [publicacionId, nombre, version]);

    return total || 0;
}

export const useConteoComentarios = (publicacionId, version = 0) => useConteo(publicacionId, COMENTARIOS, version);

// Comentarios en vivo, del más antiguo al más nuevo, como en Facebook.
// Solo se usa con el modal o el visor abiertos, para no escuchar todo el muro.
export function useComentarios(publicacionId) {
    const [estado, setEstado] = useState({ comentarios: null, error: false });

    useEffect(() => onSnapshot(
        query(sub(publicacionId, COMENTARIOS), orderBy("fecha")),
        (snap) => setEstado({
            comentarios: snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) })),
            error: false,
        }),
        (e) => {
            console.error("Error al obtener los comentarios:", e);
            setEstado({ comentarios: [], error: true });
        },
    ), [publicacionId]);

    return estado;
}

// Cuántas personas distintas comentaron, a partir de la lista ya cargada.
export const personasQueComentaron = (comentarios) => new Set((comentarios || []).map((c) => c.autorUid)).size;

export function comentar(publicacionId, user, texto) {
    return addDoc(sub(publicacionId, COMENTARIOS), {
        texto,
        autorUid: user.uid,
        autorNombre: user.displayName || user.email || "Usuario",
        autorFoto: user.photoURL || "",
        fecha: serverTimestamp(),
    });
}

// Las reglas de Firebase solo dejan borrar al autor o a un administrador.
export function borrarComentario(publicacionId, comentarioId) {
    return deleteDoc(doc(sub(publicacionId, COMENTARIOS), comentarioId));
}

// Número de personas que compartieron y la función para anotar que yo compartí.
// Compartir varias veces no suma: cada persona tiene un solo documento.
export function useCompartidos(publicacionId, version = 0) {
    const { user } = useSesion();
    const [propios, setPropios] = useState(0);
    const total = useConteo(publicacionId, COMPARTIDOS, version + propios);

    const alCompartir = () => setDoc(doc(sub(publicacionId, COMPARTIDOS), user.uid), {
        nombre: user.displayName || user.email || "Usuario",
        foto: user.photoURL || "",
        fecha: serverTimestamp(),
    })
        .then(() => setPropios((n) => n + 1))
        .catch((e) => console.warn("No se pudo anotar el compartido:", e.code));

    return { total, alCompartir };
}

// Al borrar una publicación también se van sus comentarios y compartidos (en lotes de hasta 500).
export async function borrarInteracciones(publicacionId) {
    for (const nombre of [COMENTARIOS, COMPARTIDOS]) {
        const snap = await getDocs(sub(publicacionId, nombre));
        for (let i = 0; i < snap.docs.length; i += 450) {
            const lote = writeBatch(db);
            snap.docs.slice(i, i + 450).forEach((d) => lote.delete(d.ref));
            await lote.commit();
        }
    }
}
