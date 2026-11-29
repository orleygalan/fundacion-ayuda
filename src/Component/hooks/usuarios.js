import { useEffect, useState } from "react";
import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { useSesion } from "./useSesion";

// Cada persona se anota al entrar: así los administradores pueden buscarla.
// Los administradores dejan además un perfil público para que les escriban.
export function useRegistrarUsuario() {
    const { user, esAdmin } = useSesion();

    useEffect(() => {
        const perfil = { nombre: user.displayName || user.email || "Usuario", foto: user.photoURL || "" };
        const avisar = (e) => console.warn("No se pudo guardar el perfil:", e.code);

        setDoc(doc(db, "usuarios", user.uid), { ...perfil, correo: user.email || "", ultimoAcceso: serverTimestamp() }, { merge: true }).catch(avisar);
        if (esAdmin) setDoc(doc(db, "perfiles", user.uid), perfil, { merge: true }).catch(avisar);
    }, [user, esAdmin]);
}

// Crea la cuenta: guarda que aceptó términos y privacidad, y si quiere notificaciones.
// Si ya estaba registrado no toca nada (no cambia su fecha de aceptación ni su preferencia).
export async function completarRegistro(user, notificaciones) {
    const ref = doc(db, "usuarios", user.uid);
    const actual = (await getDoc(ref)).data();
    if (actual?.terminos && actual?.privacidad) return;
    await setDoc(ref, {
        nombre: user.displayName || user.email || "Usuario",
        foto: user.photoURL || "",
        correo: user.email || "",
        terminos: true,
        privacidad: true,
        aceptoEn: serverTimestamp(),
        notificaciones: !!notificaciones,
        ultimoAcceso: serverTimestamp(),
    }, { merge: true });
}

export const guardarNotificaciones = (uid, activo) => setDoc(doc(db, "usuarios", uid), { notificaciones: activo }, { merge: true });

// Lista de registrados; las reglas solo la entregan a los administradores.
export function useUsuarios(activo) {
    const [estado, setEstado] = useState({ usuarios: null, error: false });

    useEffect(() => {
        if (!activo) return undefined;
        return onSnapshot(
            collection(db, "usuarios"),
            (snapshot) => setEstado({
                usuarios: snapshot.docs
                    .map((d) => ({ uid: d.id, ...d.data() }))
                    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "")),
                error: false,
            }),
            (e) => {
                console.warn("No se pudieron leer los usuarios:", e.code);
                setEstado({ usuarios: null, error: true });
            },
        );
    }, [activo]);

    return estado;
}

// Compara sin distinguir mayúsculas ni tildes.
const normalizar = (texto = "") => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Cada palabra escrita debe aparecer en el texto, en cualquier orden.
export function contienePalabras(texto, busqueda) {
    const donde = normalizar(texto);
    return normalizar(busqueda).split(/\s+/).filter(Boolean).every((palabra) => donde.includes(palabra));
}

export const coincide = (usuario, busqueda) => contienePalabras(`${usuario.nombre || ""} ${usuario.correo || ""}`, busqueda);
