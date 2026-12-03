import { render } from "@solidjs/web";
import App from "./App";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Nie znaleziono elementu głównego aplikacji.");

render(() => <App />, root);
