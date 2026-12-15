import { readFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { WebSocketServer } from "ws";

import { RELOAD_MESSAGE, RELOAD_PORT } from "./src/watch";

/**
 * Builds the unpacked extension into dist/, the folder Chrome loads ("Load unpacked"): the
 * popup (popup.html and its assets), the service worker as background.js, the name the manifest
 * gives it, and manifest.json and the icons, copied as they are.
 *
 *   pnpm build  → `vite build`                        one build
 *   pnpm dev    → `vite build --watch --mode watch`   a build on every change, then a reload
 */
export default defineConfig({
	plugins: [react(), tailwindcss(), packaged(), reloader()],
	resolve: {
		alias: { "@": path.join(import.meta.dirname, "src") },
	},
	build: {
		outDir: "dist",
		emptyOutDir: true,
		// Chrome loads the files as they are; there is no server to need small downloads, and
		// readable code is easier to debug in DevTools.
		minify: false,
		rolldownOptions: {
			input: {
				popup: path.join(import.meta.dirname, "popup.html"),
				background: path.join(import.meta.dirname, "src/background.ts"),
			},
			output: {
				entryFileNames: (chunk) => {
					if (chunk.name === "background") return "background.js";
					return "assets/[name]-[hash].js";
				},
			},
		},
	},
});

/**
 * Tells the extension in Chrome to reload itself after each rebuild (src/reload.ts): while
 * `pnpm dev` watches, a WebSocket server on 127.0.0.1:RELOAD_PORT says "reload" to every
 * connected extension once the new files are written. Nothing for a one-off `pnpm build`.
 *
 * It also writes into the built code whether it is watched, as `import.meta.env.WATCHED`, read
 * by background.ts: `--watch` is a fact of the build, which the code can't see otherwise. Its
 * `config` hook gets the config file merged with the command line, so `--watch` shows there.
 *
 *   vite build --watch → import.meta.env.WATCHED is true, and the extension listens
 *   vite build         → false, and the listening code is dropped from the build
 */
function reloader(): Plugin {
	let server: WebSocketServer | null = null;
	return {
		name: "xcontrol-reloader",
		config(config) {
			// `--watch` sets `build.watch` to its options, `{}` at least; else it is unset or null.
			const watched = Boolean(config.build?.watch);
			return { define: { "import.meta.env.WATCHED": JSON.stringify(watched) } };
		},
		configResolved(config) {
			if (config.build.watch === null || server !== null) return;
			server = new WebSocketServer({ host: "127.0.0.1", port: RELOAD_PORT });
		},
		writeBundle() {
			for (const client of server?.clients ?? []) client.send(RELOAD_MESSAGE);
		},
	};
}

/** The icon sizes Chrome asks for, each a PNG in icons/. */
const ICON_SIZES = [16, 32, 48, 128];

/**
 * Copies manifest.json and the icons into the build, at the paths the manifest names. Watched,
 * so `pnpm dev` rebuilds (and reloads) when manifest.json changes, a new permission included.
 */
function packaged(): Plugin {
	const file = (name: string) => path.join(import.meta.dirname, name);
	return {
		name: "xcontrol-packaged",
		buildStart() {
			this.addWatchFile(file("manifest.json"));
		},
		generateBundle() {
			this.emitFile({
				type: "asset",
				fileName: "manifest.json",
				source: readFileSync(file("manifest.json"), "utf8"),
			});
			for (const size of ICON_SIZES) {
				this.emitFile({
					type: "asset",
					fileName: `icons/${size}.png`,
					source: readFileSync(file(`icons/${size}.png`)),
				});
			}
		},
	};
}
