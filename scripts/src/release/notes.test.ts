import { describe, expect, it } from "vitest";

import { readChange, writeNotes } from "@/release/notes";

describe("readChange", () => {
	it("reads a commit's type, scope and summary", () => {
		expect(readChange("feat(youtube): hide shorts and send shorts pages home")).toEqual({
			type: "feat",
			scope: "youtube",
			summary: "hide shorts and send shorts pages home",
		});
	});

	it("reads a breaking change, and one with no scope", () => {
		expect(readChange("fix!: keep settings on update")).toEqual({
			type: "fix",
			scope: null,
			summary: "keep settings on update",
		});
	});

	it("leaves out the changes users won't notice, and subjects not written as commits", () => {
		expect(readChange("chore: bump dependencies")).toBeNull();
		expect(readChange("docs(readme): say how to release")).toBeNull();
		expect(readChange("Merge branch 'main'")).toBeNull();
	});
});

describe("writeNotes", () => {
	it("lists the changes by section, oldest first, before the install steps", () => {
		const notes = writeNotes({
			version: "0.7.0",
			subjects: [
				"fix(popup): keep the switch in place",
				"chore: bump dependencies",
				"feat(youtube): open videos in theater mode",
				"feat(youtube): hide shorts",
			],
		});
		expect(notes).toContain(
			[
				"## What's new",
				"",
				"### New",
				"- **youtube**: hide shorts",
				"- **youtube**: open videos in theater mode",
				"",
				"### Fixed",
				"- **popup**: keep the switch in place",
			].join("\n"),
		);
		expect(notes).not.toContain("bump dependencies");
		expect(notes.startsWith("Xcontrol 0.7.0,")).toBe(true);
		expect(notes.indexOf("## What's new")).toBeLessThan(notes.indexOf("## Install"));
		expect(notes.indexOf("## Install")).toBeLessThan(notes.indexOf("## Update"));
	});

	it("says so when no change is one users notice", () => {
		const notes = writeNotes({ version: "0.7.1", subjects: ["build: pin rolldown"] });
		expect(notes).toContain("Nothing you will notice");
		expect(notes).not.toContain("### New");
	});
});
