/// <reference types="vite/client" />

/** What the build writes into the code beyond Vite's own (vite.config.ts). */
interface ImportMetaEnv {
	/** Whether `pnpm dev` built it, watching (`vite build --watch`), so it reloads on rebuild. */
	readonly WATCHED: boolean;
}
