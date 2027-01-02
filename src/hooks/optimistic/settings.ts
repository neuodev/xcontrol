import { useEffect, useOptimistic, useState, useTransition } from "react";
import { safe } from "xerror-js";

import type { Settings } from "@/settings/schema";
import { loadSettings, saveSettings, watchSettings } from "@/settings/storage";
import { toastFailure } from "@/ui/toast";

/**
 * The user's settings for a page to show and change, optimistically:
 * - `current` is `null` until they first load (show a skeleton), then the last ones known;
 * - `save` shows the new settings at once, saves them, then reloads them, holding the new ones
 *   on screen until what is saved replaces them; a failure toasts, and the reload puts back
 *   what was saved before;
 * - `saving` is true from a save until its reload is in (show the bar's spinner).
 *
 * They also follow changes saved elsewhere (another popup, another Chrome) as they come.
 *
 *   save({ youtube: { hideThumbnails: true, … }, … }) → the switch shows on at once, then stays on
 */
export function useSettings() {
	const [settings, setSettings] = useState<Settings | null>(null);
	const [current, showSettings] = useOptimistic(settings);
	const [saving, startSaving] = useTransition();

	// Loads the settings once, and follows every change saved from then on.
	useEffect(() => {
		const unwatch = watchSettings(setSettings);
		void reloadSettings(setSettings);
		return unwatch;
	}, []);

	/** Shows the settings given, saves them, and holds them until the saved ones are reloaded. */
	function save(next: Settings): void {
		startSaving(async () => {
			showSettings(next);
			const saved = await safe(saveSettings(next));
			if (saved.isErr()) toastFailure("Couldn't save the setting", saved.err().message);
			await reloadSettings((reloaded) => startSaving(() => setSettings(reloaded)));
		});
	}

	return { current, saving, save };
}

/**
 * Loads the saved settings and hands them to `show`; a failure toasts, and leaves what is
 * shown as it was.
 */
async function reloadSettings(show: (settings: Settings) => void): Promise<void> {
	const loaded = await safe(loadSettings());
	if (loaded.isErr()) return toastFailure("Couldn't load your settings", loaded.err().message);
	show(loaded.unwrap());
}
