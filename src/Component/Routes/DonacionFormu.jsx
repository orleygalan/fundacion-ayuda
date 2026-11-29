import { faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../confgSDK/SDK";
import { MONTO_MAXIMO, NOMBRE, TELEFONO_DONACIONES } from "../confgSDK/marca";
import { useSesion } from "../hooks/useSesion";
import Pagina from "../reutilizarPartes/Pagina";
import Modal from "../reutilizarPartes/Modal";

const VACIO = { nombre: "", apellidos: "", email: "", telefono: "", direccion: "", ciudad: "", pais: "", cantidad: "" };

const CAMPOS = [
    { name: "nombre", etiqueta: "Nombre", autoComplete: "given-name" },
    { name: "apellidos", etiqueta: "Apellidos", autoComplete: "family-name" },
    { name: "email", etiqueta: "Correo electrónico", type: "email", autoComplete: "email" },
    { name: "telefono", etiqueta: "Número de teléfono", type: "tel", autoComplete: "tel" },
    { name: "direccion", etiqueta: "Dirección", autoComplete: "street-address" },
    { name: "ciudad", etiqueta: "Ciudad", list: "ciudades" },
    { name: "pais", etiqueta: "País", list: "paises" },
];

const TERMINOS = [
    ["Donaciones", "Al donar contribuyes directamente a apoyar a las comunidades más vulnerables. Todas las donaciones son voluntarias y no reembolsables. Nos comprometemos a usar los fondos de manera transparente y eficiente, para que lleguen a quienes más los necesitan."],
    ["Privacidad", "Respetamos tu privacidad y protegemos tus datos personales. Usaremos la información solo para procesar tu donación y mantenerte informado sobre nuestro trabajo."],
    ["Seguridad", "Nuestra página cuenta con medidas de seguridad para proteger tus datos. Sin embargo, no podemos garantizar seguridad absoluta en internet, por lo que recomendamos tomar precauciones adicionales."],
    ["Responsabilidad", `El ${NOMBRE} no se hace responsable por el uso indebido de los fondos donados por terceros. Nos comprometemos a usar los recursos de manera responsable y transparente.`],
    ["Cambios", "Podemos cambiar estos términos y condiciones en cualquier momento, sin previo aviso. Te recomendamos revisar esta página periódicamente."],
    ["Contacto", "Si tienes alguna pregunta sobre estos términos, contáctanos a los teléfonos o al correo publicados en la página."],
];

const MONTOS = [10000, 20000, 50000, 100000];

function Formulario() {
    const { user } = useSesion();
    const [datos, setDatos] = useState(VACIO);
    const [acepta, setAcepta] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [error, setError] = useState(null);

    const cantidad = Number(datos.cantidad);
    const excede = cantidad > MONTO_MAXIMO;

    const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

    const enviar = async (e) => {
        e.preventDefault();
        if (enviando) return;
        if (!Number.isInteger(cantidad) || cantidad < 1 || excede) {
            setError("La cantidad debe ser un número entero entre 1 y 1.000.000 COP.");
            return;
        }
        if (!acepta) {
            setError("Debes aceptar los términos y condiciones.");
            return;
        }
        setEnviando(true);
        setError(null);
        try {
            await addDoc(collection(db, "donations"), { ...datos, cantidad, timestamp: serverTimestamp() });
            setDatos(VACIO);
            setAcepta(false);
            setEnviado(true);
        } catch (err) {
            console.error("Error al enviar la donación:", err);
            setError("No se pudo enviar el formulario. Revisa tu conexión e intenta de nuevo.");
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <div className="donacion">
                <aside className="bloque guia">
                    <h2>Cómo donar</h2>
                    <ol className="pasos">
                        <li><b>1</b>Llena el formulario con tus datos y la cantidad.</li>
                        <li><b>2</b>Llama al +57 {TELEFONO_DONACIONES} para recibir el permiso.</li>
                        <li><b>3</b>Consigna cuando te lo confirmen.</li>
                    </ol>
                    <p className="advertencia">Revisa bien la cantidad antes de enviar. El administrador no podrá devolver el dinero en caso de error.</p>
                </aside>
                <form className="bloque formulario" onSubmit={enviar}>
                    <fieldset>
                        <legend>Tu aporte</legend>
                        <div className="montos" role="group" aria-label="Montos sugeridos">
                            {MONTOS.map((monto) => (
                                <button type="button" key={monto} aria-pressed={cantidad === monto} onClick={() => setDatos((d) => ({ ...d, cantidad: String(monto) }))}>
                                    ${monto.toLocaleString("es-CO")}
                                </button>
                            ))}
                        </div>
                        <label className="ancho">
                            Cantidad (COP)
                            <input className="campo" type="number" name="cantidad" min="1" max={MONTO_MAXIMO} step="1" inputMode="numeric" value={datos.cantidad} onChange={cambiar} aria-invalid={excede} required />
                            <small className={excede ? "mensaje-error" : undefined}>Límite máximo: 1.000.000 COP</small>
                        </label>
                    </fieldset>
                    <fieldset>
                        <legend>Tus datos</legend>
                        {CAMPOS.map(({ etiqueta, ...campo }) => (
                            <label key={campo.name} className={campo.name === "direccion" ? "ancho" : undefined}>
                                {etiqueta}
                                <input className="campo" {...campo} value={datos[campo.name]} onChange={cambiar} required />
                            </label>
                        ))}
                    </fieldset>
                    <datalist id="ciudades">
                        {["Valledupar", "Bogotá", "Medellín", "Cali"].map((c) => <option key={c} value={c} />)}
                    </datalist>
                    <datalist id="paises">
                        {["Colombia", "Estados Unidos", "México", "España"].map((p) => <option key={p} value={p} />)}
                    </datalist>

                    <details className="terminos">
                        <summary>Leer los términos y condiciones</summary>
                        <ol>
                            {TERMINOS.map(([titulo, texto]) => <li key={titulo}><strong>{titulo}.</strong> {texto}</li>)}
                        </ol>
                        <p>Al donar al {NOMBRE} aceptas estos términos. ¡Gracias por ser parte de nuestra misión!</p>
                    </details>
                    <label className="casilla">
                        <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} required />
                        Acepto los términos y condiciones
                    </label>

                    {error && <p className="mensaje-error" role="alert">{error}</p>}
                    <button type="submit" className="boton boton-sol" disabled={enviando || excede}>{enviando ? "Enviando..." : "Enviar"}</button>
                </form>
            </div>

            {enviado && (
                <Modal titulo="Formulario enviado" onCerrar={() => setEnviado(false)}>
                    <h2>Llámanos antes de consignar</h2>
                    <p>Comunícate a este número para darte el permiso de consignación:</p>
                    <p><a className="telefono-grande" href={`tel:+57${TELEFONO_DONACIONES}`}>+57 {TELEFONO_DONACIONES}</a></p>
                    <p>Esperamos tu llamada{user.displayName ? `, ${user.displayName}` : ""}.</p>
                    <button type="button" className="boton boton-lima" onClick={() => setEnviado(false)}>Aceptar</button>
                </Modal>
            )}
        </>
    );
}

export default function DonacionFormu() {
    return (
        <Pagina titulo="Donación" texto="Tu aporte ayuda a sembrar fe y esperanza." tono="sol" icono={faHandHoldingHeart}>
            <Formulario />
        </Pagina>
    );
}
