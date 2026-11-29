import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { faEnvelope, faIdCard, faPhone } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { enlaceWhatsApp, useDatos } from "../hooks/useDatos";
import Pagina from "../reutilizarPartes/Pagina";
import Fundadores from "../reutilizarPartes/Fundadores";
import ContenidoMinisterio from "../reutilizarPartes/ContenidoMinisterio";
import { EsqueletoTexto } from "../reutilizarPartes/Esqueletos";

function Contenido() {
    const { correo, telefonos, nit, cargando } = useDatos();

    if (cargando) return <EsqueletoTexto texto="Cargando la información..." bloques={3} />;

    return (
        <div className="informacion">
            <ContenidoMinisterio />

            <div className="info-contactos">
                <section className="contacto-tarjeta tono-lima">
                    <span className="contacto-icono"><FontAwesomeIcon icon={faWhatsapp} /></span>
                    <h2>WhatsApp</h2>
                    <p>Toca un número para escribirnos.</p>
                    {telefonos.map((t) => <a key={t} className="boton boton-chico" href={enlaceWhatsApp(t)} target="_blank" rel="noreferrer">{t}</a>)}
                </section>
                <section className="contacto-tarjeta tono-coral">
                    <span className="contacto-icono"><FontAwesomeIcon icon={faEnvelope} /></span>
                    <h2>Correo</h2>
                    <p className="contacto-dato">{correo}</p>
                    <a className="boton boton-chico" href={`mailto:${correo}`}>Enviar correo</a>
                </section>
                <section className="contacto-tarjeta tono-lila">
                    <span className="contacto-icono"><FontAwesomeIcon icon={faIdCard} /></span>
                    <h2>NIT</h2>
                    <p>Registro del ministerio.</p>
                    <p className="contacto-cifra">{nit}</p>
                </section>
            </div>

            <Fundadores />
        </div>
    );
}

export default function InformacionFundacion() {
    return (
        <Pagina titulo="Información" texto="Conócenos y contáctanos." tono="cielo" icono={faPhone}>
            <Contenido />
        </Pagina>
    );
}
