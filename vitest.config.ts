import path from "node:path";
import { defineConfig } from "vitest/config";

// Tests cover the extension's pure rules (src/**/*.test.ts); the popup and the service worker
// need Chrome and are checked by loading the extension. scripts/ runs its own tests, with its
// own `@/`, so they are left out here.
export default defineConfig({
	resolve: {
		alias: { "@": path.join(import.meta.dirname, "src") },
	},
	test: {
		include: ["src/**/*.test.ts"],
	},
});
