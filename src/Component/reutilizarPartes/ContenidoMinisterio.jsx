import { useDatos } from "../hooks/useDatos";

const TONOS = ["lima", "sol", "cielo", "coral", "lila", "menta", "rosa"];

const PILARES = [
    { titulo: "Objetivo", campo: "objetivo", tono: "lima" },
    { titulo: "Visión", campo: "vision", tono: "cielo" },
    { titulo: "Misión", campo: "mision", tono: "lila" },
];

// Todo lo que se escribe en Configuración → Contenido.
export default function ContenidoMinisterio() {
    const datos = useDatos();
    const { nosotros, principios, objetivos } = datos;

    return (
        <>
            <section className="ministerio-nosotros tono-menta">
                <h2>Sobre nosotros</h2>
                <p>{nosotros}</p>
            </section>

            <div className="ministerio-pilares">
                {PILARES.map((p) => (
                    <section key={p.campo} className={`tono-${p.tono}`}>
                        <h2>{p.titulo}</h2>
                        <p>{datos[p.campo]}</p>
                    </section>
                ))}
            </div>

            {principios.length > 0 && (
                <section className="ficha">
                    <h2>Principios</h2>
                    <ol className="principios">
                        {principios.map((principio, i) => (
                            <li key={`${i}-${principio}`} className={`tono-${TONOS[i % TONOS.length]}`}>
                                <b aria-hidden="true">{i + 1}</b>
                                {principio}
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            {objetivos.length > 0 && (
                <section className="ficha">
                    <h2>Objetivos generales</h2>
                    <ul className="ministerio-objetivos">
                        {objetivos.map((objetivo, i) => (
                            <li key={`${i}-${objetivo}`}>
                                <span className={`tono-${TONOS[i % TONOS.length]}`} aria-hidden="true">{i + 1}</span>
                                {objetivo}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
