import { useEffect, useState } from "react";
import { setDoc } from "firebase/firestore";
import { referenciaDatos, useDatos } from "./useDatos";

const claveDelDia = (fecha = new Date()) =>
    `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

// El versículo solo vale el día en que se publicó; a medianoche desaparece solo.
export function useVersiculoDeHoy() {
    const { versiculo } = useDatos();
    const [dia, setDia] = useState(claveDelDia);

    useEffect(() => {
        const reloj = setInterval(() => setDia(claveDelDia()), 60 * 1000);
        return () => clearInterval(reloj);
    }, []);

    return versiculo?.fecha === dia ? versiculo : null;
}

// Colores de la tarjeta: los tonos claros de la marca, donde el texto oscuro se lee bien.
export const TONOS_VERSICULO = [
    ["sol", "Amarillo"], ["lima", "Lima"], ["menta", "Menta"], ["cielo", "Celeste"],
    ["lila", "Lila"], ["rosa", "Rosa"], ["coral", "Coral"],
];
// Los versículos guardados antes del color (o con un valor desconocido) salen en amarillo.
export const tonoDe = (versiculo) => (TONOS_VERSICULO.some(([t]) => t === versiculo?.tono) ? versiculo.tono : "sol");

export const publicarVersiculo = ({ texto, cita, tono }) =>
    setDoc(referenciaDatos(), { versiculo: { texto, cita, tono, fecha: claveDelDia() } }, { merge: true });

export const eliminarVersiculo = () => setDoc(referenciaDatos(), { versiculo: null }, { merge: true });
