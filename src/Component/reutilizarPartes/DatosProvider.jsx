import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { useSesion } from "../hooks/useSesion";
import { completarDatos, DATOS_INICIALES, DatosContext, referenciaDatos } from "../hooks/useDatos";

export default function DatosProvider({ children }) {
    const { user } = useSesion();
    const [datos, setDatos] = useState({ ...DATOS_INICIALES, cargando: true });
    const uid = user?.uid;

    // Se vuelve a suscribir al cambiar la sesión, porque los permisos cambian.
    useEffect(() => onSnapshot(
        referenciaDatos(),
        (snapshot) => setDatos(completarDatos(snapshot.data())),
        (error) => {
            console.warn("No se pudieron leer los datos del ministerio:", error.code);
            setDatos((previos) => ({ ...previos, cargando: false }));
        },
    ), [uid]);

    return <DatosContext.Provider value={datos}>{children}</DatosContext.Provider>;
}
