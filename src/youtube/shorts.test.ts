import { describe, expect, it } from "vitest";

import { isShorts } from "@/youtube/shorts";

/** Whether the URL written out is Shorts, for tests that read as plain URLs. */
function isShortsAddress(address: string): boolean {
	return isShorts(new URL(address));
}

describe("isShorts", () => {
	it("is true for a Short, on any YouTube host", () => {
		expect(isShortsAddress("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(true);
		expect(isShortsAddress("https://www.youtube.com/shorts/dQw4w9WgXcQ?feature=share")).toBe(true);
		expect(isShortsAddress("https://m.youtube.com/shorts/dQw4w9WgXcQ")).toBe(true);
	});

	it("is true for the Shorts feed itself", () => {
		expect(isShortsAddress("https://www.youtube.com/shorts")).toBe(true);
		expect(isShortsAddress("https://www.youtube.com/shorts/")).toBe(true);
		expect(isShortsAddress("https://youtube.com/shorts/")).toBe(true);
	});

	it("is false for YouTube's other pages", () => {
		expect(isShortsAddress("https://www.youtube.com/")).toBe(false);
		expect(isShortsAddress("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(false);
		expect(isShortsAddress("https://www.youtube.com/results?search_query=shorts")).toBe(false);
		expect(isShortsAddress("https://www.youtube.com/shortsfan")).toBe(false);
		expect(isShortsAddress("https://www.youtube.com/@channel/shorts")).toBe(false);
	});

	it("is false for other sites", () => {
		expect(isShortsAddress("https://example.com/shorts/dQw4w9WgXcQ")).toBe(false);
		expect(isShortsAddress("https://notyoutube.com/shorts/dQw4w9WgXcQ")).toBe(false);
	});
});
