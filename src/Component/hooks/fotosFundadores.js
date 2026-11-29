import { deleteField, setDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { storage } from "../confgSDK/SDK";
import { referenciaDatos } from "./useDatos";

// Las fotos van en la carpeta de publicaciones, que ya admite subidas.
const CARPETA = "zonaPublicacion";

async function borrarArchivo(nombre) {
    if (!nombre) return;
    try {
        await deleteObject(ref(storage, `${CARPETA}/${nombre}`));
    } catch (e) {
        console.warn("No se pudo borrar la foto:", nombre, e.code);
    }
}

// Cada foto se guarda con el nombre del fundador como clave.
const guardar = (fundador, valor) => setDoc(referenciaDatos(), { fotosFundadores: { [fundador]: valor } }, { merge: true });

export async function ponerFoto(fundador, archivo, anterior) {
    const nombre = `fundador-${uuidv4()}`;
    const destino = ref(storage, `${CARPETA}/${nombre}`);
    await uploadBytes(destino, archivo);
    try {
        await guardar(fundador, { url: await getDownloadURL(destino), nombre });
    } catch (e) {
        await borrarArchivo(nombre);
        throw e;
    }
    await borrarArchivo(anterior?.nombre);
}

export async function quitarFoto(fundador, foto) {
    await guardar(fundador, deleteField());
    await borrarArchivo(foto.nombre);
}
