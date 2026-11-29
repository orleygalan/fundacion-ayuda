import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../confgSDK/SDK";
import { SesionContext } from "../hooks/useSesion";
import { esPrincipal, useAgregado } from "../hooks/administradores";

export default function SesionProvider({ children }) {
    const [estado, setEstado] = useState({ user: null, cargando: true });
    // El documento de usuarios/{uid}: dice si aceptó los términos y si quiere notificaciones.
    const [perfil, setPerfil] = useState({ uid: null, datos: undefined });

    useEffect(() => onAuthStateChanged(auth, (user) => setEstado({ user, cargando: false })), []);

    const uid = estado.user?.uid;
    useEffect(() => {
        if (!uid) return undefined;
        return onSnapshot(
            doc(db, "usuarios", uid),
            (snap) => setPerfil({ uid, datos: snap.exists() ? snap.data() : null }),
            (e) => {
                // Sin poder leer el perfil no se sabe si aceptó los términos. Bloquear dejaría a todos
                // (administradores incluidos) fuera de la aplicación, así que se le deja entrar.
                console.warn("No se pudo leer el perfil; se deja entrar sin comprobar los términos:", e.code);
                setPerfil({ uid, datos: { terminos: true, privacidad: true, sinLeer: true } });
            },
        );
    }, [uid]);

    const agregado = useAgregado(uid);

    const valor = useMemo(() => {
        const principal = !!estado.user && esPrincipal(estado.user.uid);
        const datos = perfil.uid === uid ? perfil.datos : undefined;
        return {
            ...estado,
            // Con sesión, también se espera el perfil para saber si ya está registrado.
            cargando: estado.cargando || (!!uid && datos === undefined),
            perfil: datos || null,
            // Registrado = aceptó términos y privacidad. Iniciar sesión no basta.
            registrado: !!(datos?.terminos && datos?.privacidad),
            esPrincipal: principal,
            esAdmin: principal || !!agregado,
            puedeEliminarAdmins: principal || agregado?.puedeEliminar === true,
        };
    }, [estado, perfil, uid, agregado]);

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
