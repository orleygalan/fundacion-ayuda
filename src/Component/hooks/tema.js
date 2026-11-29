const CLAVE = "tema";

export function leerTema() {
    try {
        return localStorage.getItem(CLAVE) === "oscuro" ? "oscuro" : "claro";
    } catch {
        return "claro";
    }
}

const pintar = (tema) => {
    document.documentElement.dataset.tema = tema;
};

export function guardarTema(tema) {
    try {
        localStorage.setItem(CLAVE, tema);
    } catch {
        // Sin almacenamiento la elección solo dura esta visita.
    }
    pintar(tema);
}

export const iniciarTema = () => pintar(leerTema());
