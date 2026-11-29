import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { DIRECCION, LEMA, NOMBRE, PRIVACIDAD_URL, TERMINOS_URL } from "../confgSDK/marca";
import { enlaceWhatsApp, useDatos } from "../hooks/useDatos";

// Pie de página de la parte pública: contacto, enlaces y datos del ministerio.
export default function PiePagina() {
    const { correo, telefonos, nit } = useDatos();

    return (
        <footer id="contacto" className="pie">
            <div className="pie-columnas">
                <div className="pie-marca">
                    <img src="/logo.svg" alt="" width="48" height="48" />
                    <div>
                        <strong>{NOMBRE}</strong>
                        <p>{LEMA}</p>
                    </div>
                </div>

                <div>
                    <h2>Contacto</h2>
                    <ul className="pie-lista">
                        <li><MapPin size={18} aria-hidden="true" /> <span>{DIRECCION}</span></li>
                        {telefonos.map((t) => (
                            <li key={t}><Phone size={18} aria-hidden="true" /> <a href={enlaceWhatsApp(t)} target="_blank" rel="noreferrer">{t}</a></li>
                        ))}
                        <li><Mail size={18} aria-hidden="true" /> <a href={`mailto:${correo}`}>{correo}</a></li>
                    </ul>
                </div>

                <div>
                    <h2>Enlaces</h2>
                    <ul className="pie-lista">
                        <li><Link to="/acceso">Iniciar sesión</Link></li>
                        <li><Link to="/registro">Registrarse</Link></li>
                        <li><a href={TERMINOS_URL} target="_blank" rel="noreferrer">Términos y condiciones</a></li>
                        <li><a href={PRIVACIDAD_URL} target="_blank" rel="noreferrer">Política de privacidad</a></li>
                    </ul>
                </div>
            </div>
            <p className="pie-final">© {new Date().getFullYear()} {NOMBRE}{nit ? ` · NIT ${nit}` : ""}</p>
        </footer>
    );
}
