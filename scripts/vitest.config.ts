import path from "node:path";
import { defineConfig } from "vitest/config";

// Tests cover the scripts' pure rules (src/**/*.test.ts); what runs git, gh or the build is
// checked by running it (`pnpm release --dry-run`).
export default defineConfig({
	resolve: {
		alias: { "@": path.join(import.meta.dirname, "src") },
	},
	test: {
		include: ["src/**/*.test.ts"],
	},
});
