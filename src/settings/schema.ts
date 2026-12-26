import { z } from "zod";

/** What Xcontrol changes on YouTube, each a switch the user turns on or off in the popup. */
const YouTubeSettingsSchema = z.strictObject({
	/** Whether every thumbnail shows in grey rather than colour: experimental, so off until on. */
	grayscale: z.boolean().default(false),
	/** Whether a video's preview plays as the pointer rests on its thumbnail: off until on. */
	previews: z.boolean().default(false),
});

/**
 * Which sections of X's right column show, each a switch the user turns on or off in the
 * popup: every one is hidden until its switch is on.
 */
const XSettingsSchema = z.strictObject({
	/** Whether "Today's News" shows, X's list of news stories. */
	news: z.boolean().default(false),
	/** Whether "What's happening" shows, X's list of trending topics. */
	trends: z.boolean().default(false),
	/** Whether "Who to follow" shows, the accounts X suggests. */
	suggestions: z.boolean().default(false),
});

/**
 * The user's settings, as stored, by site. A setting never saved reads as its default, so
 * nothing saved yet (a fresh install), and settings saved before a new one or a new site
 * existed, both parse; anything else (an unknown key, a wrong type) does not. For YouTube's:
 *
 *   undefined                        → { youtube: { grayscale: false, previews: false }, … }
 *   { youtube: { grayscale: true } }  → { youtube: { grayscale: true, previews: false }, … }
 *   { youtube: { grayscale: "on" } }  → fails
 */
export const SettingsSchema = z
	.strictObject({
		youtube: YouTubeSettingsSchema.prefault({}),
		x: XSettingsSchema.prefault({}),
	})
	.prefault({});

export type Settings = z.infer<typeof SettingsSchema>;

/**
 * The settings from what storage holds (`undefined` before the first save): its defaults when
 * nothing is saved, and when what is saved no longer fits the schema, so a broken or outdated
 * copy never leaves a site unhandled; the next save replaces it. For X's:
 *
 *   undefined                → { x: { news: false, trends: false, suggestions: false }, … }
 *   { x: { trends: true } }  → { x: { news: false, trends: true, suggestions: false }, … }
 *   "garbage"                → { x: { news: false, trends: false, suggestions: false }, … }
 */
export function readSettings(stored: unknown): Settings {
	const parsed = SettingsSchema.safeParse(stored);
	if (parsed.success) return parsed.data;
	return SettingsSchema.parse(undefined);
}
