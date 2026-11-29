import { useState } from "react";

// Estado de un guardado en Firebase: guardando, guardado o error.
export function useGuardado() {
    const [estado, setEstado] = useState({ guardando: false, listo: false, error: null });

    const fallar = (error) => setEstado({ guardando: false, listo: false, error });

    const ejecutar = async (accion) => {
        setEstado({ guardando: true, listo: false, error: null });
        try {
            await accion();
            setEstado({ guardando: false, listo: true, error: null });
        } catch (e) {
            console.error("Error al guardar:", e);
            fallar(e.code === "permission-denied"
                ? "Firebase no permite guardar: falta dar permiso a la colección «configuracion» en las reglas de Firestore."
                : "No se pudo guardar. Revisa tu conexión e intenta de nuevo.");
        }
    };

    const reiniciar = () => setEstado((e) => (e.listo || e.error ? { guardando: false, listo: false, error: null } : e));

    return { ...estado, ejecutar, fallar, reiniciar };
}
