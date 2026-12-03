import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MOSTRAR_DONACION } from "./Component/confgSDK/marca";
import DatosProvider from "./Component/reutilizarPartes/DatosProvider";
import SesionProvider from "./Component/reutilizarPartes/SesionProvider";
import LayoutPrivado from "./Component/reutilizarPartes/LayoutPrivado";
import LayoutPublico from "./Component/reutilizarPartes/LayoutPublico";
import { EsqueletoApp } from "./Component/reutilizarPartes/Esqueletos";
import { useSesion } from "./Component/hooks/useSesion";
import Acceso from "./Component/Routes/Acceso";
import MiDia from "./Component/Routes/MiDia";
import InformacionFundacion from "./Component/Routes/InformacionFundacion";
import Galeria from "./Component/Routes/Galeria";
import Chat from "./Component/Routes/Chat";
import Grupos from "./Component/Routes/Grupos";
import Invitacion from "./Component/Routes/Invitacion";
import Curriculum from "./Component/Routes/Curriculum";
import RevisionUsuario from "./Component/Routes/RevisionUsuario";
import DonacionFormu from "./Component/Routes/DonacionFormu";
import AnuncioBiblicos from "./Component/Routes/AnuncioBiblicos";
import NoEncontrada from "./Component/Routes/NoEncontrada";
import Legal from "./Component/Routes/Legal";
import AnalyticsTracker from "./AnalyticsTracker";

function Rutas() {
    const { user, registrado, cargando } = useSesion();
    const { pathname } = useLocation();

    // Sin esta espera, quien ya tiene sesión vería un instante la vista de visitante.
    if (cargando) return <EsqueletoApp />;

    // Entró con Google o Facebook pero no ha aceptado términos y privacidad:
    // no es una cuenta todavía, así que solo puede terminar el registro.
    if (user && !registrado) {
        return (
            <Routes>
                <Route path="/registro" element={<Acceso key="registro" registro />} />
                <Route path="/terminos" element={<Legal tipo="terminos" />} />
                <Route path="/privacidad" element={<Legal tipo="privacidad" />} />
                <Route path="/acceso" element={<Navigate to="/registro" replace state={{ sinCuenta: true }} />} />
                <Route path="*" element={<Navigate to="/registro" replace state={{ desde: pathname }} />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route path="/acceso" element={<Acceso key="acceso" />} />
            <Route path="/registro" element={<Acceso key="registro" registro />} />
            <Route path="/terminos" element={<Legal tipo="terminos" />} />
            <Route path="/privacidad" element={<Legal tipo="privacidad" />} />
            <Route element={user ? <LayoutPrivado /> : <LayoutPublico />}>
                <Route path="/" element={user ? <MiDia /> : <RevisionUsuario />} />
                <Route path="/anuncioBiblicos" element={<AnuncioBiblicos />} />
                <Route path="/informacioFundacion" element={<InformacionFundacion />} />
                <Route path="/galeria" element={<Galeria />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/grupos" element={<Grupos />} />
                <Route path="/invitacion/:grupo/:codigo" element={<Invitacion />} />
                <Route path="/curriculum" element={<Curriculum />} />
                {MOSTRAR_DONACION && <Route path="/Donacion" element={<DonacionFormu />} />}
                <Route path="*" element={<NoEncontrada />} />
            </Route>
        </Routes>
    );
}

export default function App() {
    return (
        <SesionProvider>
            <DatosProvider>
                <BrowserRouter>
                    <AnalyticsTracker />
                    <Rutas />
                </BrowserRouter>
            </DatosProvider>
        </SesionProvider>
    );
}
