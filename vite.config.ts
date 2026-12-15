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
 * gives it, and manifest.json, the stylesheets injected into sites and the icons, copied as
 * they are.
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
 * The text files copied as they are, each at the path in the build the manifest names, by that
 * path: the manifest itself, and the stylesheets injected into sites (`content_scripts`).
 *
 *   "youtube/shorts.css" → src/youtube/shorts.css copied to dist/youtube/shorts.css
 */
const SOURCE_BY_BUILD_PATH: Record<string, string> = {
	"manifest.json": "manifest.json",
	"youtube/shorts.css": "src/youtube/shorts.css",
};

/**
 * Copies manifest.json, the injected stylesheets and the icons into the build, at the paths the
 * manifest names. The text files are watched, so `pnpm dev` rebuilds (and reloads) when one
 * changes: a new permission in the manifest, a new rule in a stylesheet.
 */
function packaged(): Plugin {
	const file = (name: string) => path.join(import.meta.dirname, name);
	return {
		name: "xcontrol-packaged",
		buildStart() {
			for (const source of Object.values(SOURCE_BY_BUILD_PATH)) this.addWatchFile(file(source));
		},
		generateBundle() {
			for (const [fileName, source] of Object.entries(SOURCE_BY_BUILD_PATH)) {
				this.emitFile({ type: "asset", fileName, source: readFileSync(file(source), "utf8") });
			}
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
