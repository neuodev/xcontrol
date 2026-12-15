import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

import { ROOT } from "@/root";

/**
 * A version as Chrome takes it in a manifest: one to four whole numbers, dot-separated, no
 * leading zeros ("0.6.1", "1.2"), never a tag's "v0.6.1" nor a pre-release's "0.6.1-beta".
 */
const VersionSchema = z.string().regex(/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){0,3}$/);

/**
 * The manifest's version, the one field a release reads. Loose rather than strict: every other
 * field (permissions, content scripts) is Chrome's to check, and listing them here would make
 * each change to the manifest a change to the release too.
 */
const ManifestSchema = z.looseObject({ version: VersionSchema });

/**
 * Reads the version to release, from manifest.json, the one place it is written (AGENTS.md,
 * Build and reload): "0.6.1".
 */
export function readVersion(): string {
	const manifest = readFileSync(path.join(ROOT, "manifest.json"), "utf8");
	return ManifestSchema.parse(JSON.parse(manifest)).version;
}
