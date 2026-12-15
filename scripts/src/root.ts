import path from "node:path";

/** The repository's root folder, where manifest.json and the extension's package live. */
export const ROOT = path.join(import.meta.dirname, "../..");
