import { FacebookAuthProvider, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../confgSDK/SDK";

const MENSAJES = {
    "auth/popup-blocked": "Tu navegador bloqueó la ventana de inicio de sesión. Permite las ventanas emergentes e intenta de nuevo.",
    "auth/account-exists-with-different-credential": "Ese correo ya está registrado con otro método. Entra con el botón que usaste la primera vez.",
    "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase para iniciar sesión.",
    "auth/network-request-failed": "No hay conexión. Revisa tu internet e intenta de nuevo.",
};

const CANCELADOS = ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"];

async function iniciar(proveedor) {
    try {
        await signInWithPopup(auth, proveedor);
        return null;
    } catch (error) {
        if (CANCELADOS.includes(error.code)) return null;
        console.error("Error al iniciar sesión:", error);
        return MENSAJES[error.code] || "No se pudo iniciar sesión. Intenta de nuevo.";
    }
}

export const entrarConGoogle = () => iniciar(new GoogleAuthProvider());
export const entrarConFacebook = () => iniciar(new FacebookAuthProvider());
