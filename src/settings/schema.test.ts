import { describe, expect, it } from "vitest";

import { readSettings } from "@/settings/schema";

/** The settings of a fresh install: every switch at its default, off. */
const DEFAULTS = { youtube: { grayscale: false, previews: false } };

describe("readSettings", () => {
	it("reads nothing saved as the defaults, every switch off", () => {
		expect(readSettings(undefined)).toEqual(DEFAULTS);
		expect(readSettings({})).toEqual(DEFAULTS);
		expect(readSettings({ youtube: {} })).toEqual(DEFAULTS);
	});

	it("reads what is saved", () => {
		expect(readSettings({ youtube: { grayscale: true, previews: true } })).toEqual({
			youtube: { grayscale: true, previews: true },
		});
	});

	it("reads settings saved before one existed, that one at its default", () => {
		expect(readSettings({ youtube: { grayscale: true } })).toEqual({
			youtube: { grayscale: true, previews: false },
		});
	});

	it("reads what no longer fits the schema as the defaults", () => {
		expect(readSettings("garbage")).toEqual(DEFAULTS);
		expect(readSettings({ youtube: { grayscale: "on" } })).toEqual(DEFAULTS);
		expect(readSettings({ youtube: { grayscale: true, autoplay: false } })).toEqual(DEFAULTS);
		expect(readSettings({ tiktok: {} })).toEqual(DEFAULTS);
	});
});
