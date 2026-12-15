/**
 * Writes a release's notes for the friends who install it: what changed for them, read from
 * the commits since the last release, then how to install and update it.
 *
 * Only the commits a user notices are listed, by their Conventional Commits type; the rest
 * (docs, refactors, tests, builds, chores) are left out, as is any subject not written that way.
 *
 *   "feat(youtube): hide shorts and send shorts pages home"
 *     → under "New": "- **youtube**: hide shorts and send shorts pages home"
 *   "chore: bump dependencies" → left out
 */

import { filter, groupBy, isNonNullish, map, pipe } from "remeda";

/** The commit types a user notices, in the order their sections come in the notes. */
const CHANGE_TYPES = ["feat", "fix", "perf"] as const;

/** A commit type a user notices: "feat". */
type ChangeType = (typeof CHANGE_TYPES)[number];

/** Each noticed commit type's section title: a "feat" is listed under "New". */
const SECTION_BY_TYPE: Record<ChangeType, string> = {
	feat: "New",
	fix: "Fixed",
	perf: "Faster",
};

/** What the notes say when a release has no change a user notices. */
const NO_CHANGES = "Nothing you will notice: only behind-the-scenes work.";

/** One change a user notices, read from its commit's subject. */
type Change = {
	/** Its kind: "feat" for something new, "fix" for a bug gone, "perf" for something faster. */
	type: ChangeType;
	/** The area it changed, when the commit names one: "youtube". */
	scope: string | null;
	/** What it does, as the commit says it: "hide shorts and send shorts pages home". */
	summary: string;
};

/**
 * A Conventional Commits subject: its type, its scope in brackets if any, an optional "!" for a
 * breaking change, then ": " and the summary. "feat(youtube)!: drop x" → feat, youtube, "drop x".
 */
const SUBJECT_PATTERN = /^(?<type>[a-z]+)(?:\((?<scope>[^)]+)\))?!?: (?<summary>.+)$/;

/**
 * Writes the notes of one release, in GitHub's Markdown.
 *
 * Takes the version released ("0.6.1") and the subjects of the commits it adds since the last
 * release, newest first, as `git log` lists them. Returns the notes: the changes users notice,
 * by section, then the install and update steps.
 */
export function writeNotes({ version, subjects }: { version: string; subjects: string[] }) {
	return [
		`Xcontrol ${version}, for Chrome and the browsers built on it (Edge, Brave, Arc).`,
		writeChanges(subjects),
		INSTALL_STEPS,
		UPDATE_STEPS,
	].join("\n\n");
}

/**
 * Writes the "What's new" part: a section per kind of change, in CHANGE_TYPES' order, each
 * listing its changes oldest first, so they read in the order they were made. With no change a
 * user notices, it says so.
 */
function writeChanges(subjects: string[]): string {
	const changesByType = pipe(
		subjects.toReversed(),
		map(readChange),
		filter(isNonNullish),
		groupBy((change) => change.type),
	);
	const sections = pipe(
		CHANGE_TYPES,
		map((type) => writeSection({ title: SECTION_BY_TYPE[type], changes: changesByType[type] })),
		filter(isNonNullish),
	);
	if (sections.length === 0) return `## What's new\n\n${NO_CHANGES}`;
	return ["## What's new", ...sections].join("\n\n");
}

/**
 * Writes one section, its title then a line per change, or nothing when the release has no
 * change of its kind.
 */
function writeSection({ title, changes }: { title: string; changes: Change[] | undefined }) {
	if (!changes) return null;
	return [`### ${title}`, ...changes.map(writeChangeLine)].join("\n");
}

/** Writes a change as a list item, its scope first in bold: "- **youtube**: hide shorts". */
function writeChangeLine(change: Change): string {
	if (change.scope === null) return `- ${change.summary}`;
	return `- **${change.scope}**: ${change.summary}`;
}

/**
 * Reads the change a commit's subject describes, or null when users won't notice it (a chore,
 * a refactor) or the subject is not a Conventional Commit.
 *
 *   "fix(popup): keep the switch in place" → { type: "fix", scope: "popup", summary: "keep…" }
 *   "Merge branch 'x'"                     → null
 */
export function readChange(subject: string): Change | null {
	const groups = SUBJECT_PATTERN.exec(subject)?.groups;
	if (!groups?.type || !groups.summary) return null;
	if (!isChangeType(groups.type)) return null;
	return { type: groups.type, scope: groups.scope ?? null, summary: groups.summary };
}

/** Says whether a commit type is one a user notices: "feat" yes, "chore" no. */
function isChangeType(type: string): type is ChangeType {
	return CHANGE_TYPES.some((changeType) => changeType === type);
}

/**
 * How to install the extension for the first time. Chrome tells an unpacked extension apart by
 * its folder's path, so the steps ask for a folder kept for good.
 */
const INSTALL_STEPS = `## Install

1. Download \`xcontrol.zip\` below and unzip it where it will stay, such as your Documents: it
   makes an \`xcontrol\` folder.
2. Open \`chrome://extensions\` (\`edge://extensions\` in Edge) and turn on "Developer mode".
3. Press "Load unpacked" and pick that \`xcontrol\` folder.`;

/**
 * How to move to this release from an earlier one, keeping the settings: the new files go in
 * the same folder, as a folder at another path would be loaded as another extension, starting
 * from scratch.
 */
const UPDATE_STEPS = `## Update

1. Delete the \`xcontrol\` folder you loaded, then unzip this release's \`xcontrol.zip\` in the
   same place, so the new folder has the old one's path and Chrome keeps your settings.
2. On \`chrome://extensions\`, press reload on Xcontrol's card.`;
