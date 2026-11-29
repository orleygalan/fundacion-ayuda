import { createPortal } from "react-dom";
import { useBarra } from "../hooks/useBarra";

export default function EnBarra({ children }) {
    const lugar = useBarra();
    return lugar ? createPortal(children, lugar) : null;
}
