/**
 * Releases Xcontrol on GitHub for friends to install: tags the version in manifest.json
 * (`v0.6.1`) on `main` as pushed, with notes on what changed and `xcontrol.zip` attached, the
 * extension built, which they unzip and load with "Load unpacked".
 *
 *   pnpm release             releases manifest.json's version
 *   pnpm release --dry-run   does every step but publishing, and skips the checks on git and
 *                            gh, to see the archive and notes before a real release
 *
 *   1. Publishable: on `main`, nothing uncommitted, HEAD pushed, gh signed in, and the version
 *      not released before (release/git.ts). Bump manifest.json's version in a commit first.
 *   2. Checks: lints, typechecks and tests the repository, as `pnpm lint`, `pnpm typecheck` and
 *      `pnpm test` do.
 *   3. Build: builds into tmp/release/xcontrol/, apart from dist/, and zips it into
 *      tmp/release/xcontrol.zip (release/package.ts).
 *   4. Notes: the changes users notice since the last release, from the commits' subjects, then
 *      the install and update steps (release/notes.ts), written to tmp/release/notes.md.
 *   5. Publish: `gh release create`, which tags the commit on GitHub, then fetches the tag.
 *
 * It stops at the first step that fails, saying why, before anything is published.
 */

import { writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import { printStep, readCommand, runCommand } from "@/release/command";
import { checkPublishable, readHead, readSubjectsSinceRelease } from "@/release/git";
import { writeNotes } from "@/release/notes";
import { packageExtension, RELEASE_FOLDER } from "@/release/package";
import { readVersion } from "@/release/version";

const { values: options } = parseArgs({
	options: { "dry-run": { type: "boolean", default: false } },
});
const dryRun = options["dry-run"];
const version = readVersion();
const tag = `v${version}`;

printStep(`Publishable: ${tag}`);
if (dryRun) console.log("A dry run: nothing is published, and git and gh are not checked.");
if (!dryRun) checkPublishable(tag);

printStep("Checks");
runCommand(["pnpm", "lint"]);
runCommand(["pnpm", "typecheck"]);
runCommand(["pnpm", "test"]);

printStep("Build");
const archive = packageExtension();
console.log(archive);

printStep("Notes");
const notes = writeNotes({ version, subjects: readSubjectsSinceRelease() });
const notesFile = path.join(RELEASE_FOLDER, "notes.md");
writeFileSync(notesFile, notes);
console.log(notes);

if (dryRun) {
	printStep("Dry run done: nothing published");
	process.exit(0);
}

printStep("Publish");
runCommand([
	"gh",
	"release",
	"create",
	tag,
	archive,
	`--target=${readHead()}`,
	`--title=Xcontrol ${version}`,
	`--notes-file=${notesFile}`,
]);
runCommand(["git", "fetch", "--quiet", "--tags", "origin"]);
console.log(readCommand(["gh", "release", "view", tag, "--json=url", "--jq=.url"]));
