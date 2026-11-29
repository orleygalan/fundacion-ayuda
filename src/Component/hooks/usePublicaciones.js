import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../confgSDK/SDK";

const milisegundos = (fecha) => fecha?.toMillis?.() ?? 0;

// Una sola suscripción para toda la colección: los "me gusta" llegan en vivo.
export function usePublicaciones() {
    const [estado, setEstado] = useState({ publicaciones: [], cargando: true, error: false });

    useEffect(() => onSnapshot(
        collection(db, "copyOfTheUuidLibraryUrl"),
        (snapshot) => {
            const publicaciones = snapshot.docs
                .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))
                .filter((p) => p.url || p.metadatoComment)
                .sort((a, b) => milisegundos(b.timestamp) - milisegundos(a.timestamp));
            setEstado({ publicaciones, cargando: false, error: false });
        },
        (error) => {
            console.error("Error al obtener las publicaciones:", error);
            setEstado({ publicaciones: [], cargando: false, error: true });
        },
    ), []);

    return estado;
}
