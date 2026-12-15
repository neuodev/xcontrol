import { rmSync } from "node:fs";
import path from "node:path";

import { runCommand } from "@/release/command";
import { ROOT } from "@/root";

/**
 * Where a release builds, apart from `dist`: the copy loaded in Chrome while developing, which
 * `pnpm dev` may be rebuilding, stays as it is. Under tmp/, which git ignores.
 */
export const RELEASE_FOLDER = path.join(ROOT, "tmp/release");

/**
 * The folder the archive unzips to, the one a user picks in "Load unpacked". Always the same
 * name, so unzipping an update where the last one was gives the same path, which Chrome tells
 * the extension by.
 */
const EXTENSION_FOLDER = "xcontrol";

/**
 * The archive attached to each release. Always the same name, so GitHub's link to the latest
 * release's file never changes: …/releases/latest/download/xcontrol.zip.
 */
const ARCHIVE = "xcontrol.zip";

/**
 * Builds the extension as `pnpm build` does (unwatched: it never reaches for the dev reload
 * server) into tmp/release/xcontrol/, then zips that folder into tmp/release/xcontrol.zip,
 * starting from an empty tmp/release/ so nothing of an earlier release slips in. Returns the
 * archive's path.
 *
 *   tmp/release/xcontrol.zip
 *     xcontrol/manifest.json, xcontrol/background.js, xcontrol/popup.html, …
 */
export function packageExtension(): string {
	rmSync(RELEASE_FOLDER, { recursive: true, force: true });
	const output = path.join(RELEASE_FOLDER, EXTENSION_FOLDER);
	runCommand(["pnpm", "exec", "vite", "build", "--outDir", output, "--emptyOutDir"]);
	// -r takes the folder whole; -X leaves out macOS's extra file attributes.
	runCommand(["zip", "-r", "-X", "-q", ARCHIVE, EXTENSION_FOLDER], RELEASE_FOLDER);
	return path.join(RELEASE_FOLDER, ARCHIVE);
}
