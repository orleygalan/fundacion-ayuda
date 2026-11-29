import { collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { db, storage } from "../confgSDK/SDK";
import { marcarPropio } from "./propios";

export const PUBLICACIONES = "copyOfTheUuidLibraryUrl";
export const HISTORIAS = "historias";

// Las historias usan la misma carpeta de Storage que las publicaciones.
const CARPETA = "zonaPublicacion";
const HORA = 60 * 60 * 1000;

export const DURACIONES = [
    { horas: 24, etiqueta: "24 horas" },
    { horas: 168, etiqueta: "Una semana" },
];

export const milisegundos = (fecha) => fecha?.toMillis?.() ?? fecha?.getTime?.() ?? 0;

// Las publicaciones antiguas guardan los "me gusta" por la dirección del archivo.
export const claveMeGusta = (p) => p.claveMeGusta || p.url || p.id;

async function subir(archivo) {
    const nombre = uuidv4();
    const destino = ref(storage, `${CARPETA}/${nombre}`);
    await uploadBytes(destino, archivo);
    return { name: nombre, url: await getDownloadURL(destino), type: archivo.type };
}

// El documento ya no apunta al archivo: si no se puede borrar, solo queda sin uso.
async function borrarArchivo(nombre) {
    if (!nombre) return;
    try {
        await deleteObject(ref(storage, `${CARPETA}/${nombre}`));
    } catch (e) {
        console.warn("No se pudo borrar el archivo:", nombre, e.code);
    }
}

// Sube el archivo y guarda el documento; si lo segundo falla, no deja el archivo suelto.
async function crearConArchivo(coleccion, archivo, datos) {
    const medio = archivo ? await subir(archivo) : { name: "", url: "", type: "" };
    // El id se crea antes de escribir para que este dispositivo no se avise a sí mismo.
    const nuevo = doc(collection(db, coleccion));
    marcarPropio(nuevo.id);
    try {
        await setDoc(nuevo, { ...medio, ...datos });
    } catch (e) {
        await borrarArchivo(medio.name);
        throw e;
    }
}

export async function crearPublicacion({ texto, archivo }) {
    await crearConArchivo(PUBLICACIONES, archivo, { metadatoComment: texto, timestamp: serverTimestamp() });
}

// archivo: uno nuevo reemplaza al anterior. quitar: deja la publicación sin archivo.
export async function editarPublicacion(publicacion, { texto, archivo, quitar }) {
    const cambios = { metadatoComment: texto };
    if (archivo) Object.assign(cambios, await subir(archivo));
    else if (quitar) Object.assign(cambios, { name: "", url: "", type: "" });

    const cambiaArchivo = !!archivo || quitar;
    if (cambiaArchivo) cambios.claveMeGusta = claveMeGusta(publicacion);

    await updateDoc(doc(db, PUBLICACIONES, publicacion.id), cambios);
    if (cambiaArchivo) await borrarArchivo(publicacion.name);
}

export async function eliminarPublicacion(publicacion) {
    await deleteDoc(doc(db, PUBLICACIONES, publicacion.id));
    await borrarArchivo(publicacion.name);
}

export async function crearHistoria({ texto, archivo, fondo, horas, autor }) {
    await crearConArchivo(HISTORIAS, archivo, {
        texto,
        fondo,
        horas,
        creada: serverTimestamp(),
        expira: new Date(Date.now() + horas * HORA),
        autorUid: autor.uid,
        autorNombre: autor.displayName || autor.email || "Administrador",
        autorFoto: autor.photoURL || "",
    });
}

// La duración siempre se cuenta desde que se creó la historia.
export async function editarHistoria(historia, { texto, horas }) {
    const creada = milisegundos(historia.creada) || Date.now();
    await updateDoc(doc(db, HISTORIAS, historia.id), { texto, horas, expira: new Date(creada + horas * HORA) });
}

export async function eliminarHistoria(historia) {
    await deleteDoc(doc(db, HISTORIAS, historia.id));
    await borrarArchivo(historia.name);
}
