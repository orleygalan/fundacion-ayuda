import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, query, Timestamp, where } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { HISTORIAS, PUBLICACIONES } from "./contenido";
import { esPropio } from "./propios";
import { useDatos } from "./useDatos";

// Notificaciones de contenido nuevo: publicaciones, anuncios, historias y versículo del día.
// Funcionan mientras la aplicación está abierta (aunque sea en otra pestaña o minimizada).
// Con la aplicación cerrada hace falta Firebase Cloud Messaging y Cloud Functions.

export const soportaAvisos = () => typeof window !== "undefined" && "Notification" in window;
export const permisoAvisos = () => (soportaAvisos() ? Notification.permission : "no-soportado");

// Debe llamarse desde un toque (casilla o interruptor): los navegadores lo exigen.
export async function pedirPermisoAvisos() {
    if (!soportaAvisos()) return "no-soportado";
    if (Notification.permission !== "default") return Notification.permission;
    try {
        return await Notification.requestPermission();
    } catch {
        return Notification.permission;
    }
}

let trabajador = null;
const registrarTrabajador = () => {
    if (!("serviceWorker" in navigator)) return Promise.resolve(null);
    trabajador ??= navigator.serviceWorker.register("/sw-avisos.js").catch((e) => {
        console.warn("No se pudo registrar el service worker de avisos:", e);
        return null;
    });
    return trabajador;
};

// Notificación del sistema (la del celular o la del escritorio).
async function avisarAlSistema({ titulo, cuerpo, url, etiqueta }) {
    if (permisoAvisos() !== "granted") return;
    const opciones = { body: cuerpo, icon: "/logo.svg", badge: "/logo.svg", tag: etiqueta, data: { url } };
    try {
        const registro = await registrarTrabajador();
        if (registro) {
            await (await navigator.serviceWorker.ready).showNotification(titulo, opciones);
            return;
        }
        new Notification(titulo, opciones);
    } catch (e) {
        console.warn("No se pudo mostrar la notificación:", e);
    }
}

const recortar = (texto = "", n = 120) => (texto.length > n ? `${texto.slice(0, n - 1)}…` : texto);

// Qué se escucha y cómo se cuenta cada cosa nueva.
const FUENTES = [
    {
        coleccion: PUBLICACIONES,
        campo: "timestamp",
        aviso: (d) => ({ titulo: "Nueva publicación", cuerpo: recortar(d.metadatoComment) || "Se compartió una foto o un video.", url: "/" }),
    },
    {
        coleccion: "announcements",
        campo: "timestamp",
        aviso: (d) => ({ titulo: "Nuevo anuncio", cuerpo: recortar(d.text), url: "/anuncioBiblicos" }),
    },
    {
        coleccion: HISTORIAS,
        campo: "creada",
        aviso: (d) => ({ titulo: "Nueva historia", cuerpo: `${d.autorNombre || "El ministerio"} compartió una historia.`, url: "/" }),
    },
];

// Escucha solo lo que se cree desde ahora. Devuelve los avisos dentro de la app (tarjetas emergentes).
export function useAvisos(activo) {
    const [emergentes, setEmergentes] = useState([]);
    const navegar = useNavigate();
    const { versiculo, cargando: cargandoDatos } = useDatos();
    const versiculoInicial = useRef(undefined);

    const cerrar = (id) => setEmergentes((lista) => lista.filter((a) => a.id !== id));

    const avisar = (aviso) => {
        const id = `${Date.now()}-${Math.random()}`;
        setEmergentes((lista) => [...lista.slice(-2), { ...aviso, id }]);
        setTimeout(() => cerrar(id), 7000);
        // Con la app a la vista basta la tarjeta; si está en otra pestaña o minimizada, avisa el sistema.
        if (document.visibilityState !== "visible" || !document.hasFocus()) avisarAlSistema({ ...aviso, etiqueta: aviso.titulo });
    };
    const avisarRef = useRef(avisar);
    avisarRef.current = avisar;

    useEffect(() => {
        if (!activo) return undefined;
        registrarTrabajador();
        const desde = Timestamp.now();
        const cancelar = FUENTES.map(({ coleccion, campo, aviso }) => onSnapshot(
            query(collection(db, coleccion), where(campo, ">", desde)),
            (snap) => snap.docChanges().forEach((cambio) => {
                // Lo que se acaba de crear desde este mismo dispositivo no se avisa.
                if (cambio.type !== "added" || cambio.doc.metadata.hasPendingWrites || esPropio(cambio.doc.id)) return;
                avisarRef.current(aviso(cambio.doc.data()));
            }),
            (e) => console.warn(`No se pudo escuchar ${coleccion}:`, e.code),
        ));
        return () => cancelar.forEach((fin) => fin());
    }, [activo]);

    // Versículo del día: se avisa cuando cambia respecto al que había al abrir la app.
    // El punto de partida se toma cuando llegan los datos reales (no los de relleno mientras cargan),
    // y se mantiene al día aunque las notificaciones estén apagadas, para no avisar de algo viejo al activarlas.
    useEffect(() => {
        if (cargandoDatos) return;
        const clave = versiculo ? `${versiculo.fecha}|${versiculo.texto}` : null;
        const anterior = versiculoInicial.current;
        versiculoInicial.current = clave;
        if (anterior === undefined || !activo || !clave || clave === anterior) return;
        avisarRef.current({ titulo: "Versículo del día", cuerpo: recortar(`“${versiculo.texto}” (${versiculo.cita})`), url: "/" });
    }, [versiculo, activo, cargandoDatos]);

    // Al tocar una notificación del sistema, el service worker pide ir a su sección.
    useEffect(() => {
        if (!("serviceWorker" in navigator)) return undefined;
        const alMensaje = (e) => { if (e.data?.tipo === "ir-a") navegar(e.data.url); };
        navigator.serviceWorker.addEventListener("message", alMensaje);
        return () => navigator.serviceWorker.removeEventListener("message", alMensaje);
    }, [navegar]);

    return { emergentes, cerrar, ir: (aviso) => { cerrar(aviso.id); navegar(aviso.url); } };
}
