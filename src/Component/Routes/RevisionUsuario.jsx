import { useState } from "react";
import { Link } from "react-router-dom";
import { LEMA, NOMBRE } from "../confgSDK/marca";
import { useDatos } from "../hooks/useDatos";
import Biblia3D from "../reutilizarPartes/Biblia3D";
import { EscenaEquipo, EscenaFamilias } from "../reutilizarPartes/Animados";
import TitularAnimado from "../reutilizarPartes/TitularAnimado";
import { EsqueletoTexto } from "../reutilizarPartes/Esqueletos";
import portada from "../img/portada.webp";

const PILARES = [
    { titulo: "Objetivo", campo: "objetivo", tono: "lima" },
    { titulo: "Visión", campo: "vision", tono: "cielo" },
    { titulo: "Misión", campo: "mision", tono: "lila" },
];

const TONOS = ["lima", "sol", "cielo", "coral", "lila"];

function Pilares() {
    const datos = useDatos();
    const [activo, setActivo] = useState(0);
    const pilar = PILARES[activo];

    return (
        <section className={`ficha pilares tono-${pilar.tono}`}>
            <Biblia3D />
            <div className="pestanas-pilar" role="tablist" aria-label="Objetivo, visión y misión">
                {PILARES.map((p, i) => (
                    <button type="button" key={p.titulo} id={`pilar-${i}`} role="tab" aria-selected={i === activo} aria-controls="pilar-panel" onClick={() => setActivo(i)}>
                        {p.titulo}
                    </button>
                ))}
            </div>
            <div id="pilar-panel" role="tabpanel" aria-labelledby={`pilar-${activo}`}>
                <p className="pilar-texto">{datos[pilar.campo]}</p>
            </div>
        </section>
    );
}

export default function RevisionUsuario() {
    const { nosotros, principios, objetivos, cargando } = useDatos();

    return (
        <div className="pagina mosaico">
            <section className="ficha titular">
                <TitularAnimado
                    titulo="Transformando vidas a través de la gestión social comunitaria"
                    destacado="vidas"
                    texto={`El ${NOMBRE} brinda apoyo y oportunidades para crear espacios recreativos en familia en las áreas física, mental y espiritual.`}
                />
                <div className="acciones">
                    <Link to="/registro" className="boton boton-lima">Únete a nosotros</Link>
                    <a href="#nosotros" className="boton boton-claro">Conócenos</a>
                </div>
            </section>
            <section className="cartel">
                <img
                    src={portada}
                    width="1536"
                    height="1024"
                    alt={`${NOMBRE}. Lucas 8:11: “La semilla es la palabra de Dios”. ${LEMA}`}
                />
            </section>

            <section id="nosotros" className="ficha nosotros tono-menta">
                <h2>Sobre nosotros</h2>
                {cargando ? <EsqueletoTexto /> : <p>{nosotros}</p>}
            </section>
            <div className="foto">
                <EscenaFamilias />
            </div>

            <Pilares />

            <section id="principios" className="ficha">
                <h2>{principios.length === 10 ? "Diez principios" : "Nuestros principios"}</h2>
                <ol className="principios">
                    {principios.map((principio, i) => (
                        <li key={`${i}-${principio}`} className={`tono-${TONOS[i % TONOS.length]}`}>
                            <b aria-hidden="true">{i + 1}</b>
                            {principio}
                        </li>
                    ))}
                </ol>
            </section>

            <section id="objetivos" className="ficha objetivos">
                <h2>Objetivos generales</h2>
                <ul>
                    {objetivos.map((objetivo, i) => <li key={`${i}-${objetivo}`}>{objetivo}</li>)}
                </ul>
            </section>
            <div className="lado">
                <div className="foto">
                    <EscenaEquipo />
                </div>
                <div className="ficha proposito tono-coral">
                    <p>Buscamos conformar un sistema de evangelización como medio para las grandes ciudades.</p>
                </div>
            </div>
        </div>
    );
}
