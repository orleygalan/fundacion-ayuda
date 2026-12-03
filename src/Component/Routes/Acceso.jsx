import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { faFacebookF, faGoogle } from "@fortawesome/free-brands-svg-icons";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { entrarConFacebook, entrarConGoogle } from "../Authentications/login";
import { auth } from "../confgSDK/SDK";
import { LEMA, NOMBRE } from "../confgSDK/marca";
import { pedirPermisoAvisos } from "../hooks/avisos";
import { completarRegistro } from "../hooks/usuarios";
import { mensajeDeError } from "../hooks/tiempo";
import { useSesion } from "../hooks/useSesion";
import Biblia3D from "../reutilizarPartes/Biblia3D";
import EnlaceLegal from "../reutilizarPartes/EnlaceLegal";

// Iniciar sesión y registrarse NO son lo mismo:
// - Registro: aceptar términos y privacidad (obligatorio) crea la cuenta.
// - Inicio de sesión: solo para quien ya se registró; si no, se le manda aquí a registrarse.
const ERROR_REGISTRO = "error-registro";

function Casillas({ acepta, onCambiar }) {
    const marcar = (campo) => (e) => {
        const valor = e.target.checked;
        // El permiso se pide con este toque: los navegadores no dejan pedirlo más tarde.
        if (campo === "avisos" && valor) pedirPermisoAvisos();
        onCambiar((a) => ({ ...a, [campo]: valor }));
    };

    return (
        <fieldset className="acceso-casillas">
            <legend className="solo-lector">Términos y preferencias</legend>
            <div className="casilla-legal">
                <label className="casilla-acepto">
                    <input type="checkbox" checked={acepta.terminos} onChange={marcar("terminos")} required />
                    <span>
                        Acepto los términos y condiciones. <span className="obligatoria" aria-label="obligatoria">*</span>
                    </span>
                </label>
                <EnlaceLegal tipo="terminos">Leer términos y condiciones</EnlaceLegal>
            </div>
            <div className="casilla-legal">
                <label className="casilla-acepto">
                    <input type="checkbox" checked={acepta.privacidad} onChange={marcar("privacidad")} required />
                    <span>
                        Acepto la política de privacidad y autorizo el tratamiento de mis datos personales, incluidos los sensibles. <span className="obligatoria" aria-label="obligatoria">*</span>
                    </span>
                </label>
                <EnlaceLegal tipo="privacidad">Leer política de privacidad y tratamiento de datos</EnlaceLegal>
            </div>
            <label className="casilla-acepto">
                <input type="checkbox" checked={acepta.avisos} onChange={marcar("avisos")} />
                <span>Quiero recibir notificaciones de publicaciones, anuncios, historias y el versículo del día. <small>Puedes cambiarlo cuando quieras en Configuración.</small></span>
            </label>
            <p className="acceso-nota"><span className="obligatoria">*</span> Obligatorias</p>
        </fieldset>
    );
}

export default function Acceso({ registro = false }) {
    const { user, registrado } = useSesion();
    const { state } = useLocation();
    const navegar = useNavigate();
    const [acepta, setAcepta] = useState({ terminos: false, privacidad: false, avisos: false });
    // Si guardar la cuenta falla justo después de la ventana de Google o Facebook, esta pantalla
    // se desmonta mientras carga el perfil; el error se guarda para mostrarlo al volver.
    const [error, setError] = useState(() => {
        const guardado = sessionStorage.getItem(ERROR_REGISTRO);
        sessionStorage.removeItem(ERROR_REGISTRO);
        return guardado;
    });
    const [entrando, setEntrando] = useState(false);

    if (user && registrado) return <Navigate to={state?.desde || "/"} replace />;

    const listo = acepta.terminos && acepta.privacidad;
    const bloqueado = entrando || (registro && !listo);

    // Google o Facebook; en el registro, además se guarda la aceptación.
    const entrar = async (metodo) => {
        setEntrando(true);
        setError(null);
        const fallo = await metodo();
        if (fallo) setError(fallo);
        else if (registro && auth.currentUser) {
            try {
                await completarRegistro(auth.currentUser, acepta.avisos);
            } catch (e) {
                console.error("Error al crear la cuenta:", e);
                sessionStorage.setItem(ERROR_REGISTRO, mensajeDeError(e));
                setError(mensajeDeError(e));
            }
        }
        setEntrando(false);
    };

    // Ya eligió su cuenta de Google o Facebook pero aún no se registra.
    const crearCuenta = async () => {
        setEntrando(true);
        setError(null);
        try {
            await completarRegistro(user, acepta.avisos);
        } catch (e) {
            console.error("Error al crear la cuenta:", e);
            setError(mensajeDeError(e));
            setEntrando(false);
        }
    };

    // A mitad del registro hay que cerrar la sesión ANTES de ir al inicio: si no, la ruta
    // todavía ve a alguien sin registrar y lo devuelve aquí.
    const volverAlInicio = async (e) => {
        if (!user) return;
        e.preventDefault();
        await signOut(auth);
        navegar("/");
    };

    const nombre = user?.displayName || user?.email;

    return (
        <main className="acceso">
            <div className="acceso-tarjeta">
                {/* Dentro de la tarjeta, arriba a la izquierda sobre la franja verde.
                    Solo el ícono; el nombre lo leen los lectores de pantalla y aparece al pasar el mouse. */}
                <Link to="/" className="acceso-volver" aria-label="Volver al inicio" title="Volver al inicio" onClick={volverAlInicio}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </Link>
                <aside className="acceso-lado" aria-hidden="true">
                    <Biblia3D />
                    <blockquote>“La semilla es la palabra de Dios.”<cite>Lucas 8:11</cite></blockquote>
                    <p>{NOMBRE}</p>
                </aside>

                <section className="acceso-formulario">
                    <img src="/logo.svg" alt="" width="56" height="56" />
                    {user ? (
                        <>
                            <h1>Termina tu registro</h1>
                            <p className="acceso-texto">
                                {state?.sinCuenta
                                    ? "Todavía no tienes una cuenta. Para crearla, acepta los términos y la política de privacidad."
                                    : "Para continuar, acepta los términos y la política de privacidad."}
                            </p>
                            <div className="acceso-yo">
                                <img src={user.photoURL || "/logo.svg"} alt="" referrerPolicy="no-referrer" />
                                <div><strong>{nombre}</strong>{user.email && user.email !== nombre && <span>{user.email}</span>}</div>
                            </div>
                            <Casillas acepta={acepta} onCambiar={setAcepta} />
                            <button type="button" className="boton acceso-crear" disabled={entrando || !listo} onClick={crearCuenta}>
                                {entrando ? "Creando tu cuenta..." : "Crear mi cuenta"}
                            </button>
                            {error && <p className="mensaje-error" role="alert">{error}</p>}
                            <p className="acceso-cambio">¿No eres tú? <button type="button" onClick={() => signOut(auth)}>Usar otra cuenta</button></p>
                        </>
                    ) : (
                        <>
                            <h1>{registro ? "Crea tu cuenta" : "Inicia sesión"}</h1>
                            <p className="acceso-texto">
                                {registro
                                    ? "Regístrate con una cuenta que ya tienes. No necesitas otra contraseña."
                                    : "Entra con la cuenta con la que te registraste."}
                            </p>
                            {registro && <Casillas acepta={acepta} onCambiar={setAcepta} />}
                            <button type="button" className="boton boton-google" disabled={bloqueado} onClick={() => entrar(entrarConGoogle)}>
                                <FontAwesomeIcon icon={faGoogle} /> {registro ? "Registrarme" : "Continuar"} con Google
                            </button>
                            <button type="button" className="boton boton-facebook" disabled={bloqueado} onClick={() => entrar(entrarConFacebook)}>
                                <FontAwesomeIcon icon={faFacebookF} /> {registro ? "Registrarme" : "Continuar"} con Facebook
                            </button>
                            {registro && !listo && <p className="acceso-nota">Marca las dos casillas obligatorias para continuar.</p>}
                            {error && <p className="mensaje-error" role="alert">{error}</p>}
                            <p className="acceso-cambio">
                                {registro ? "¿Ya tienes cuenta?" : "¿Es tu primera vez?"}{" "}
                                <Link to={registro ? "/acceso" : "/registro"} state={state} onClick={() => setError(null)}>
                                    {registro ? "Inicia sesión" : "Regístrate"}
                                </Link>
                            </p>
                        </>
                    )}
                </section>
            </div>

            <p className="acceso-lema">{LEMA}</p>
        </main>
    );
}
