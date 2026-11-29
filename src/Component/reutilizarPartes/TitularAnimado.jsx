import { useEffect, useState } from "react";
import { faPause, faPlay } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// Milisegundos entre letras y pausas del ciclo.
const ESCRIBIR_TITULO = 90;
const ESCRIBIR_TEXTO = 35;
const BORRAR_TITULO = 50;
const BORRAR_TEXTO = 18;
const ESPERA_COMPLETO = 3000;
const ESPERA_RECORTADO = 500;

const sinAnimaciones = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// El título conserva todo menos la última palabra.
const corteTitulo = (texto) => texto.lastIndexOf(" ") + 1;
// El párrafo conserva la primera mitad, sin partir palabras.
const corteTexto = (texto) => texto.indexOf(" ", Math.floor(texto.length / 2)) + 1;

// Borra y vuelve a escribir solo el tramo que va desde "corte" hasta el final.
function useMaquina(total, corte, escribir, borrar, activa) {
    const [estado, setEstado] = useState({ letras: total, borrando: true });

    useEffect(() => {
        if (!activa) return undefined;
        const { letras, borrando } = estado;
        let espera;
        let siguiente;

        if (borrando && letras > corte) {
            espera = letras === total ? ESPERA_COMPLETO : borrar;
            siguiente = { letras: letras - 1, borrando: true };
        } else if (borrando) {
            espera = ESPERA_RECORTADO;
            siguiente = { letras, borrando: false };
        } else {
            espera = escribir;
            siguiente = { letras: letras + 1, borrando: letras + 1 >= total };
        }

        const reloj = setTimeout(() => setEstado(siguiente), espera);
        return () => clearTimeout(reloj);
    }, [estado, total, corte, escribir, borrar, activa]);

    // En pausa o sin animaciones se muestra todo el contenido.
    return activa ? estado.letras : total;
}

// Resalta en color una palabra de la parte fija.
function resaltar(texto, palabra) {
    const inicio = texto.indexOf(palabra);
    if (!palabra || inicio < 0) return texto;
    return (
        <>
            {texto.slice(0, inicio)}
            <em>{palabra}</em>
            {texto.slice(inicio + palabra.length)}
        </>
    );
}

// El texto completo está siempre en la página y lo "borrado" solo se oculta:
// así ninguna palabra cambia de línea ni empuja a las demás.
function Escritura({ texto, letras, destacado, cursor }) {
    return (
        <span aria-hidden="true">
            {resaltar(texto.slice(0, letras), destacado)}
            {cursor}
            <span className="sin-escribir">{texto.slice(letras)}</span>
        </span>
    );
}

export default function TitularAnimado({ titulo, destacado, texto }) {
    const [reducido] = useState(sinAnimaciones);
    const [pausado, setPausado] = useState(false);
    const activa = !reducido && !pausado;

    const letrasTitulo = useMaquina(titulo.length, corteTitulo(titulo), ESCRIBIR_TITULO, BORRAR_TITULO, activa);
    const letrasTexto = useMaquina(texto.length, corteTexto(texto), ESCRIBIR_TEXTO, BORRAR_TEXTO, activa);
    const cursor = activa && <span className="cursor" />;

    return (
        <>
            <h1>
                <span className="solo-lector">{titulo}</span>
                <Escritura texto={titulo} letras={letrasTitulo} destacado={destacado} cursor={cursor} />
            </h1>
            <p>
                <span className="solo-lector">{texto}</span>
                <Escritura texto={texto} letras={letrasTexto} cursor={cursor} />
            </p>
            {!reducido && (
                <button
                    type="button"
                    className="pausa-animacion"
                    onClick={() => setPausado((v) => !v)}
                    aria-label={pausado ? "Reanudar animación" : "Pausar animación"}
                    title={pausado ? "Reanudar animación" : "Pausar animación"}
                >
                    <FontAwesomeIcon icon={pausado ? faPlay : faPause} />
                </button>
            )}
        </>
    );
}
