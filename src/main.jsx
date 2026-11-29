import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { iniciarTema } from "./Component/hooks/tema";
import "./index.css";
import "./App.css";

iniciarTema();
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
