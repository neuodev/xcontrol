import { describe, expect, it } from "vitest";

import { readSettings } from "@/settings/schema";

/** The settings of a fresh install: every switch at its default, off. */
const DEFAULTS = {
	youtube: { grayscaleThumbnails: false, hideThumbnails: false, playPreviewsOnHover: false },
	x: { showTodaysNews: false, showWhatsHappening: false, showWhoToFollow: false },
};

describe("readSettings", () => {
	it("reads nothing saved as the defaults, every switch off", () => {
		expect(readSettings(undefined)).toEqual(DEFAULTS);
		expect(readSettings({})).toEqual(DEFAULTS);
		expect(readSettings({ youtube: {}, x: {} })).toEqual(DEFAULTS);
	});

	it("reads what is saved", () => {
		const saved = {
			youtube: { grayscaleThumbnails: true, hideThumbnails: true, playPreviewsOnHover: true },
			x: { showTodaysNews: true, showWhatsHappening: true, showWhoToFollow: true },
		};
		expect(readSettings(saved)).toEqual(saved);
	});

	it("reads settings saved before one existed, that one at its default", () => {
		expect(
			readSettings({ youtube: { grayscaleThumbnails: true }, x: { showWhatsHappening: true } }),
		).toEqual({
			youtube: { grayscaleThumbnails: true, hideThumbnails: false, playPreviewsOnHover: false },
			x: { showTodaysNews: false, showWhatsHappening: true, showWhoToFollow: false },
		});
	});

	it("keeps settings saved before a site existed, that site at its defaults", () => {
		expect(
			readSettings({ youtube: { grayscaleThumbnails: true, playPreviewsOnHover: true } }),
		).toEqual({
			youtube: { grayscaleThumbnails: true, hideThumbnails: false, playPreviewsOnHover: true },
			x: DEFAULTS.x,
		});
	});

	it("keeps settings saved under their old names", () => {
		const saved = {
			youtube: { grayscale: true, previews: false },
			x: { news: false, trends: true, suggestions: true },
		};
		expect(readSettings(saved)).toEqual({
			youtube: { grayscaleThumbnails: true, hideThumbnails: false, playPreviewsOnHover: false },
			x: { showTodaysNews: false, showWhatsHappening: true, showWhoToFollow: true },
		});
	});

	it("reads what no longer fits the schema as the defaults", () => {
		expect(readSettings("garbage")).toEqual(DEFAULTS);
		expect(readSettings({ youtube: { hideThumbnails: "on" } })).toEqual(DEFAULTS);
		expect(readSettings({ youtube: { hideThumbnails: true, autoplay: false } })).toEqual(DEFAULTS);
		expect(readSettings({ x: { showWhatsHappening: "on" } })).toEqual(DEFAULTS);
		expect(readSettings({ tiktok: {} })).toEqual(DEFAULTS);
	});
});
