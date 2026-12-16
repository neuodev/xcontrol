import { describe, expect, it } from "vitest";

import { isRecentPressOn } from "@/facebook/press";

/** A video in the feed, 500 × 280 px, 100 px from the top of the viewport. */
const video = { left: 0, top: 100, right: 500, bottom: 380 };

/** The time of each check, in ms since the page opened. */
const now = 10_000;

describe("isRecentPressOn", () => {
	it("is true for a recent press on the box, its edges included", () => {
		expect(isRecentPressOn({ press: { x: 250, y: 240, time: 9_000 }, box: video, now })).toBe(true);
		expect(isRecentPressOn({ press: { x: 0, y: 380, time: 5_000 }, box: video, now })).toBe(true);
	});

	it("is false for a press too long ago", () => {
		expect(isRecentPressOn({ press: { x: 250, y: 240, time: 4_000 }, box: video, now })).toBe(
			false,
		);
	});

	it("is false for a press beside the box", () => {
		expect(isRecentPressOn({ press: { x: 250, y: 420, time: 9_900 }, box: video, now })).toBe(
			false,
		);
		expect(isRecentPressOn({ press: { x: 501, y: 240, time: 9_900 }, box: video, now })).toBe(
			false,
		);
	});

	it("is false with no press at all", () => {
		expect(isRecentPressOn({ press: null, box: video, now })).toBe(false);
	});
});
