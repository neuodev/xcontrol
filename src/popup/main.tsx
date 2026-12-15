import "@/ui/styles.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@/popup/app";
import { followSystemTheme } from "@/ui/theme";

followSystemTheme();

// The popup, drawn into popup.html's one element.
const root = document.getElementById("root");
if (!root) throw new Error("popup.html must contain a #root element");

createRoot(root).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
