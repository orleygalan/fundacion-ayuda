import { createContext, useContext } from "react";

export const SesionContext = createContext({ user: null, cargando: true, perfil: null, registrado: false, esAdmin: false, esPrincipal: false, puedeEliminarAdmins: false });
export const useSesion = () => useContext(SesionContext);
