/**
 * What a release asks of the repository: that it releases `main` as pushed, a version not
 * released before, and which commits it adds since the last release.
 */

import { checkCommand, readCommand, stopRelease } from "@/release/command";

/** The branch every release is made from (AGENTS.md, Commits: no other branches). */
const RELEASE_BRANCH = "main";

/** The remote GitHub knows the repository by, where `main` is pushed and tags are made. */
const REMOTE = "origin";

/**
 * Stops the release unless what it would publish is exactly `main` as pushed, from a gh signed
 * in, at a version not released before, so the repository and its releases never drift apart.
 * Each rule, with what to do about it:
 *
 * - on `main`: switch to it;
 * - no uncommitted change, staged or not, nor untracked file: commit or remove it;
 * - HEAD is origin's `main`: push it, or pull what is newer there;
 * - gh is signed in: `gh auth login`;
 * - no release nor tag `v<version>` yet: bump manifest.json's version.
 */
export function checkPublishable(tag: string): void {
	const branch = readCommand(["git", "branch", "--show-current"]);
	if (branch !== RELEASE_BRANCH) stopRelease(`on ${branch}, not ${RELEASE_BRANCH}`);

	const changes = readCommand(["git", "status", "--porcelain"]);
	if (changes) stopRelease(`uncommitted changes:\n${changes}`);

	readCommand(["git", "fetch", "--quiet", REMOTE, RELEASE_BRANCH]);
	const head = readHead();
	const pushed = readCommand(["git", "rev-parse", `${REMOTE}/${RELEASE_BRANCH}`]);
	if (head !== pushed) stopRelease(`HEAD is not ${REMOTE}/${RELEASE_BRANCH}: push or pull first`);

	const signedIn = checkCommand(["gh", "auth", "status"]);
	if (!signedIn) stopRelease("gh is not signed in: run `gh auth login`");

	const released = checkCommand(["gh", "release", "view", tag]);
	if (released) stopRelease(`${tag} is already released: bump the version in manifest.json`);

	const tagged = checkCommand(["git", "rev-parse", "--verify", "--quiet", `refs/tags/${tag}`]);
	if (tagged) stopRelease(`tag ${tag} already exists: bump the version in manifest.json`);
}

/** The commit being released, in full: "5afd44b3e1…". */
export function readHead(): string {
	return readCommand(["git", "rev-parse", "HEAD"]);
}

/**
 * The subjects of the commits this release adds, newest first: those since the last release's
 * tag (the highest `v…` version), or every commit for the first release.
 *
 *   tags v0.6.0, v0.5.0 → `git log v0.6.0..HEAD` → ["feat(youtube): …", "fix(popup): …"]
 */
export function readSubjectsSinceRelease(): string[] {
	const tags = readCommand(["git", "tag", "--list", "v*", "--sort=-v:refname"]);
	const lastTag = tags.split("\n").at(0);
	const range = lastTag ? `${lastTag}..HEAD` : "HEAD";
	const subjects = readCommand(["git", "log", "--format=%s", range]);
	return subjects.split("\n").filter(Boolean);
}
