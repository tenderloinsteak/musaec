import { createRoot } from "react-dom/client";
import MusaecApp from "../src/components/MusaecApp";
import "./font.css";
import "../src/app/globals.css";

createRoot(document.getElementById("root")!).render(<MusaecApp />);
