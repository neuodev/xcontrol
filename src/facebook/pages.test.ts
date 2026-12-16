import { describe, expect, it } from "vitest";

import { isBlockedPage } from "@/facebook/pages";

/** Whether the URL written out is blocked, for tests that read as plain URLs. */
function isBlockedAddress(address: string): boolean {
	return isBlockedPage(new URL(address));
}

describe("isBlockedPage", () => {
	it("is true for Reels, on any Facebook host", () => {
		expect(isBlockedAddress("https://www.facebook.com/reel/1146615314655077/?s=ifu")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/reel/?s=tab")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/reel")).toBe(true);
		expect(isBlockedAddress("https://m.facebook.com/reel/1146615314655077")).toBe(true);
		expect(isBlockedAddress("https://facebook.com/reels/create/")).toBe(true);
	});

	it("is true for a profile's reels and search's", () => {
		expect(isBlockedAddress("https://www.facebook.com/zuck/reels/")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/search/reels/?q=cats")).toBe(true);
	});

	it("is true for the Video tab's feed", () => {
		expect(isBlockedAddress("https://www.facebook.com/watch/?ref=tab")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/watch")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/watch/live/")).toBe(true);
	});

	it("is true for stories", () => {
		expect(isBlockedAddress("https://www.facebook.com/stories/108374/UzpfSVNDOjE/")).toBe(true);
		expect(isBlockedAddress("https://www.facebook.com/stories/create/")).toBe(true);
		expect(isBlockedAddress("https://m.facebook.com/stories")).toBe(true);
	});

	it("is false for one video", () => {
		expect(isBlockedAddress("https://www.facebook.com/watch/?v=1234567890")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/neuodev/videos/1234567890/")).toBe(false);
	});

	it("is false for Facebook's other pages", () => {
		expect(isBlockedAddress("https://www.facebook.com/")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/groups/?ref=bookmarks")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/reelsfan")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/watchmaker")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/search/top/?q=reel")).toBe(false);
		expect(isBlockedAddress("https://www.facebook.com/storiesfan")).toBe(false);
	});

	it("is false for other sites", () => {
		expect(isBlockedAddress("https://example.com/reel/1146615314655077")).toBe(false);
		expect(isBlockedAddress("https://notfacebook.com/watch/")).toBe(false);
	});
});
