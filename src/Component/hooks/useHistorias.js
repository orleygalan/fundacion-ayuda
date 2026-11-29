import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { HISTORIAS, milisegundos } from "./contenido";

// Historias vigentes, agrupadas por quien las publicó.
export function useHistorias(miUid) {
    const [historias, setHistorias] = useState(null);
    const [error, setError] = useState(null);
    const [ahora, setAhora] = useState(Date.now);

    useEffect(() => onSnapshot(
        collection(db, HISTORIAS),
        (snapshot) => {
            setHistorias(snapshot.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) })));
            setAhora(Date.now());
            setError(null);
        },
        (e) => {
            console.warn("No se pudieron leer las historias:", e.code);
            setError(e.code || "error");
        },
    ), []);

    // Las vencidas desaparecen sin recargar la página.
    useEffect(() => {
        const reloj = setInterval(() => setAhora(Date.now()), 60 * 1000);
        return () => clearInterval(reloj);
    }, []);

    const grupos = useMemo(() => {
        const vigentes = (historias || [])
            .filter((h) => milisegundos(h.expira) > ahora)
            .sort((a, b) => milisegundos(a.creada) - milisegundos(b.creada));
        const porAutor = new Map();
        vigentes.forEach((h) => porAutor.set(h.autorUid, [...(porAutor.get(h.autorUid) || []), h]));
        return [...porAutor.entries()]
            .map(([uid, lista]) => ({ uid, historias: lista, ultima: lista.at(-1) }))
            .sort((a, b) => (b.uid === miUid) - (a.uid === miUid) || milisegundos(b.ultima.creada) - milisegundos(a.ultima.creada));
    }, [historias, ahora, miUid]);

    return { grupos, cargando: !historias && !error, error };
}
