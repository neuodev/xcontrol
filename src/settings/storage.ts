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
 * Saves the user's settings, all of them at once, in place of what was saved; every page
 * watching them (`watchSettings`) hears of it. Rejects when Chrome can't save them.
 */
export async function saveSettings(settings: Settings): Promise<void> {
	await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
}

/**
 * Calls `onChange` with the new settings each time they are saved, from the popup or another
 * Chrome the user is signed in to, so what it governs follows at once, with no page reload.
 * Returns the function that stops watching (a popup's component, as it unmounts).
 */
export function watchSettings(onChange: (settings: Settings) => void): () => void {
	const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
		const change = changes[SETTINGS_KEY];
		if (change === undefined) return;
		onChange(readSettings(change.newValue));
	};
	chrome.storage.sync.onChanged.addListener(listener);
	return () => chrome.storage.sync.onChanged.removeListener(listener);
}

/**
 * Hands the settings to `apply` now, then again each time they change, from the popup, so a
 * switch shows at once on every open tab of a site. It watches before it loads, so a change
 * saved while loading is not missed. For a site's script, which follows them as long as its
 * page is open.
 */
export async function followSettings(apply: (settings: Settings) => void): Promise<void> {
	watchSettings(apply);
	apply(await loadSettings());
}
