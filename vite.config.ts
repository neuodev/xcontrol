import { readFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { build } from "rolldown";
import { defineConfig, type Plugin } from "vite";
import { WebSocketServer } from "ws";

import { RELOAD_MESSAGE, RELOAD_PORT } from "./src/watch";

/**
 * Builds the unpacked extension into dist/, the folder Chrome loads ("Load unpacked"): the
 * popup (popup.html and its assets), the service worker as background.js, the name the manifest
 * gives it, the scripts injected into sites, each bundled into one file, and manifest.json,
 * the stylesheets injected into sites and the icons, copied as they are.
 *
 *   pnpm build  → `vite build`                        one build
 *   pnpm dev    → `vite build --watch --mode watch`   a build on every change, then a reload
 */
export default defineConfig({
	plugins: [react(), tailwindcss(), packaged(), contentScripts(), reloader()],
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
	"youtube/thumbnails.css": "src/youtube/thumbnails.css",
	"youtube/recommendations.css": "src/youtube/recommendations.css",
	"facebook/feeds.css": "src/facebook/feeds.css",
	"facebook/ads.css": "src/facebook/ads.css",
	"facebook/notifications.css": "src/facebook/notifications.css",
};

/**
 * The scripts injected into sites (`content_scripts`), by the path in the build the manifest
 * names: each bundled with all it imports into one file, as Chrome runs a content script as a
 * classic script, never a module that can import another file.
 */
const CONTENT_SCRIPT_BY_BUILD_PATH: Record<string, string> = {
	"youtube/content.js": "src/youtube/content.ts",
	"facebook/content.js": "src/facebook/content.ts",
};

/**
 * Bundles each content script on its own, beside the main build (rolldown, Vite's own
 * bundler): the main build splits what its entries share into common files, which a content
 * script could not import. Each one becomes a single self-running file (an IIFE), the `@/`
 * imports resolved as everywhere else.
 *
 * Its own files are watched, so `pnpm dev` rebuilds (and reloads) when one changes; the
 * packages it bundles (zod, xerror-js) are not, as they change only on install.
 */
function contentScripts(): Plugin {
	const sources = path.join(import.meta.dirname, "src");
	return {
		name: "xcontrol-content-scripts",
		async buildStart() {
			for (const [fileName, source] of Object.entries(CONTENT_SCRIPT_BY_BUILD_PATH)) {
				const bundle = await bundleScript(path.join(import.meta.dirname, source), sources);
				for (const id of bundle.moduleIds) if (id.startsWith(sources)) this.addWatchFile(id);
				this.emitFile({ type: "asset", fileName, source: bundle.code });
			}
		},
	};
}

/**
 * Bundles one script and all it imports into a single self-running file, unminified like the
 * rest of the build. Returns its code and the files it was made from, to watch.
 */
async function bundleScript(entry: string, sources: string) {
	const output = await build({
		input: entry,
		resolve: { alias: { "@": sources } },
		output: { format: "iife", codeSplitting: false, minify: false },
		write: false,
	});
	const chunk = output.output.at(0);
	if (chunk?.type !== "chunk") throw new Error(`Bundling ${entry} made no script`);
	return chunk;
}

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
