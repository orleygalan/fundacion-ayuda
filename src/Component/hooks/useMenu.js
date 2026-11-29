import { createContext, useContext } from "react";

// Permite abrir el menú lateral desde la barra de cada página (en celular).
export const MenuContext = createContext({ abierto: false, abrir: () => {} });
export const useMenu = () => useContext(MenuContext);
