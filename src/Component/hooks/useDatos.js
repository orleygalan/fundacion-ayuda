import { createContext, useContext } from "react";
import { doc } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { CORREO, FUNDADORES, NIT, TELEFONOS } from "../confgSDK/marca";
import { CONTENIDO_INICIAL } from "../confgSDK/contenidoInicial";

export const referenciaDatos = () => doc(db, "configuracion", "general");

export const DATOS_INICIALES = {
    correo: CORREO,
    telefonos: TELEFONOS,
    nit: NIT,
    fundadores: FUNDADORES,
    fotosFundadores: {},
    versiculo: null,
    ...CONTENIDO_INICIAL,
};

const texto = (valor, respaldo) => (typeof valor === "string" && valor.trim() ? valor : respaldo);

const lista = (valor, respaldo) => {
    if (!Array.isArray(valor)) return respaldo;
    return valor.filter((v) => typeof v === "string" && v.trim());
};

// Lo que falte o llegue mal desde Firebase se completa con los datos iniciales.
export function completarDatos(guardado = {}) {
    const v = guardado.versiculo;
    return {
        correo: texto(guardado.correo, CORREO),
        telefonos: lista(guardado.telefonos, TELEFONOS),
        nit: texto(guardado.nit, NIT),
        fundadores: lista(guardado.fundadores, FUNDADORES),
        versiculo: v?.texto && v?.cita ? v : null,
        fotosFundadores: guardado.fotosFundadores || {},
        nosotros: texto(guardado.nosotros, CONTENIDO_INICIAL.nosotros),
        objetivo: texto(guardado.objetivo, CONTENIDO_INICIAL.objetivo),
        vision: texto(guardado.vision, CONTENIDO_INICIAL.vision),
        mision: texto(guardado.mision, CONTENIDO_INICIAL.mision),
        principios: lista(guardado.principios, CONTENIDO_INICIAL.principios),
        objetivos: lista(guardado.objetivos, CONTENIDO_INICIAL.objetivos),
    };
}

export const DatosContext = createContext(DATOS_INICIALES);
export const useDatos = () => useContext(DatosContext);

const digitos = (telefono) => telefono.replace(/\D/g, "");

// Un número de 10 dígitos se toma como celular de Colombia.
export const enlaceWhatsApp = (telefono) => {
    const numero = digitos(telefono);
    return `https://wa.me/${numero.length === 10 ? `57${numero}` : numero}`;
};
