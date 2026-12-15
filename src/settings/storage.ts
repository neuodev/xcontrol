import { safe } from "xerror-js";

import { readSettings, type Settings } from "@/settings/schema";

/**
 * The key the settings are saved under, in Chrome's synced storage: they follow the user to
 * each Chrome they sign in to, and every part of Xcontrol (the popup, a site's script) reads
 * the same copy.
 */
const SETTINGS_KEY = "settings";

/** Reads the user's settings: each one never saved reads as its default (schema.ts). */
export async function loadSettings(): Promise<Settings> {
	const stored = await safe(chrome.storage.sync.get(SETTINGS_KEY)).expect("loading the settings");
	return readSettings(stored[SETTINGS_KEY]);
}

/**
 * Calls `onChange` with the new settings each time they are saved, from the popup or another
 * Chrome the user is signed in to, so what it governs follows at once, with no page reload.
 */
export function watchSettings(onChange: (settings: Settings) => void): void {
	chrome.storage.sync.onChanged.addListener((changes) => {
		const change = changes[SETTINGS_KEY];
		if (change === undefined) return;
		onChange(readSettings(change.newValue));
	});
}
