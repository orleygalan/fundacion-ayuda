import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes, uploadBytesResumable } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { db, storage } from "../confgSDK/SDK";
import { milisegundos } from "./contenido";

// La colección y la carpeta de los PDF son las que ya usaba el sitio.
const COLECCION = "pdfs";

export function useCurriculos() {
    const [estado, setEstado] = useState({ curriculos: null, error: false });

    useEffect(() => onSnapshot(
        collection(db, COLECCION),
        (snapshot) => {
            const curriculos = snapshot.docs
                .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))
                .filter((c) => c.url)
                .sort((a, b) => milisegundos(b.timestamp) - milisegundos(a.timestamp));
            setEstado({ curriculos, error: false });
        },
        (e) => {
            console.error("Error al obtener los currículums:", e);
            setEstado({ curriculos: null, error: true });
        },
    ), []);

    return estado;
}

// Las fotos van en la carpeta de publicaciones, que ya admite subidas.
async function subirFoto(foto) {
    const fotoNombre = `foto-${uuidv4()}`;
    const destino = ref(storage, `zonaPublicacion/${fotoNombre}`);
    await uploadBytes(destino, foto);
    return { fotoNombre, fotoUrl: await getDownloadURL(destino) };
}

async function borrar(ruta) {
    try {
        await deleteObject(ref(storage, ruta));
    } catch (e) {
        console.warn("No se pudo borrar el archivo:", ruta, e.code);
    }
}

const subirPdf = (destino, pdf, onProgreso) => new Promise((resolver, rechazar) => {
    const tarea = uploadBytesResumable(destino, pdf);
    tarea.on("state_changed", (s) => onProgreso((s.bytesTransferred / s.totalBytes) * 100), rechazar, resolver);
});

export async function crearCurriculo({ pdf, foto, persona, oficio, onProgreso }) {
    const name = `${uuidv4()}-${pdf.name}`;
    const destino = ref(storage, `pdfs/${name}`);
    const datosFoto = await subirFoto(foto);
    try {
        await subirPdf(destino, pdf, onProgreso);
        const url = await getDownloadURL(destino);
        await setDoc(doc(db, COLECCION, name), { name, url, persona, comment: oficio, ...datosFoto, timestamp: serverTimestamp() });
    } catch (e) {
        await borrar(`zonaPublicacion/${datosFoto.fotoNombre}`);
        await borrar(`pdfs/${name}`);
        throw e;
    }
}

export async function editarCurriculo(curriculo, { foto, persona, oficio }) {
    const datosFoto = foto ? await subirFoto(foto) : {};
    await updateDoc(doc(db, COLECCION, curriculo.id), { persona, comment: oficio, ...datosFoto });
    if (foto && curriculo.fotoNombre) await borrar(`zonaPublicacion/${curriculo.fotoNombre}`);
}

export async function eliminarCurriculo(curriculo) {
    await deleteDoc(doc(db, COLECCION, curriculo.id));
    await borrar(`pdfs/${curriculo.name || curriculo.id}`);
    if (curriculo.fotoNombre) await borrar(`zonaPublicacion/${curriculo.fotoNombre}`);
}
