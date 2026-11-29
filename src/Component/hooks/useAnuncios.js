import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../confgSDK/SDK";

// Anuncios en vivo, del más reciente al más antiguo.
export function useAnuncios() {
    const [estado, setEstado] = useState({ anuncios: null, error: false });

    useEffect(() => onSnapshot(
        collection(db, "announcements"),
        (snapshot) => {
            const lista = snapshot.docs.map((d) => {
                const datos = d.data();
                return { id: d.id, text: datos.text, color: datos.color, fecha: datos.timestamp?.toDate?.() ?? null };
            });
            setEstado({ anuncios: lista.sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0)), error: false });
        },
        (e) => {
            console.error("Error al obtener los anuncios:", e);
            setEstado({ anuncios: null, error: true });
        },
    ), []);

    return estado;
}

export const fechaLarga = (fecha) => fecha.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
