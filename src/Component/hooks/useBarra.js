import { createContext, useContext } from "react";

// Espacio de la barra superior donde cada sección pone su buscador.
export const BarraContext = createContext(null);
export const useBarra = () => useContext(BarraContext);

// Espacio al inicio de la barra (a la izquierda del título): ahí va la flecha de volver del chat.
export const BarraInicioContext = createContext(null);
export const useBarraInicio = () => useContext(BarraInicioContext);
