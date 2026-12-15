import { z } from "zod";

/** What Xcontrol changes on YouTube, each a switch the user turns on or off in the popup. */
const YouTubeSettingsSchema = z.strictObject({
	/** Whether every thumbnail shows in grey rather than colour: experimental, so off until on. */
	grayscale: z.boolean().default(false),
	/** Whether a video's preview plays as the pointer rests on its thumbnail: off until on. */
	previews: z.boolean().default(false),
});

/**
 * The user's settings, as stored. A setting never saved reads as its default, so nothing saved
 * yet (a fresh install), and settings saved before a new one existed, both parse; anything else
 * (an unknown key, a wrong type) does not.
 *
 *   undefined                        → { youtube: { grayscale: false, previews: false } }
 *   { youtube: { grayscale: true } }  → { youtube: { grayscale: true, previews: false } }
 *   { youtube: { grayscale: "on" } }  → fails
 */
export const SettingsSchema = z
	.strictObject({
		youtube: YouTubeSettingsSchema.prefault({}),
	})
	.prefault({});

export type Settings = z.infer<typeof SettingsSchema>;

/**
 * The settings from what storage holds (`undefined` before the first save): its defaults when
 * nothing is saved, and when what is saved no longer fits the schema, so a broken or outdated
 * copy never leaves YouTube unhandled; the next save replaces it.
 *
 *   undefined                        → { youtube: { grayscale: false, previews: false } }
 *   { youtube: { grayscale: true } }  → { youtube: { grayscale: true, previews: false } }
 *   "garbage"                        → { youtube: { grayscale: false, previews: false } }
 */
export function readSettings(stored: unknown): Settings {
	const parsed = SettingsSchema.safeParse(stored);
	if (parsed.success) return parsed.data;
	return SettingsSchema.parse(undefined);
}
