import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { useAdministradores } from "./administradores";

// Quiénes administran y con qué nombre y foto se muestran.
export function usePerfilesAdmin() {
    const { ids, agregados, error } = useAdministradores();
    const [propios, setPropios] = useState({});
    const lista = ids.join(",");

    useEffect(() => {
        const bajas = lista.split(",").map((uid) => onSnapshot(
            doc(db, "perfiles", uid),
            (snap) => {
                if (snap.exists()) setPropios((previos) => ({ ...previos, [uid]: snap.data() }));
            },
            (e) => console.warn("No se pudo leer el perfil:", e.code),
        ));
        return () => bajas.forEach((baja) => baja());
    }, [lista]);

    // Quien aún no ha vuelto a entrar usa los datos con los que fue agregado.
    const perfiles = { ...Object.fromEntries((agregados || []).map((a) => [a.uid, a])), ...propios };

    return { ids, perfiles, agregados, error };
}

export const nombreDeAdmin = (uid, perfiles, ids) => perfiles[uid]?.nombre || `Administrador ${ids.indexOf(uid) + 1}`;
