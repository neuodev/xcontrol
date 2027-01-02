import { isPlainObject, mapKeys } from "remeda";
import { z } from "zod";

/**
 * The name each renamed setting has now, by the one it was saved under before, YouTube's then
 * X's, so what the user turned on then stays on.
 */
const SETTING_BY_OLD_NAME = new Map([
	["grayscale", "grayscaleThumbnails"],
	["collapsed", "hideThumbnails"],
	["previews", "playPreviewsOnHover"],
	["news", "showTodaysNews"],
	["trends", "showWhatsHappening"],
	["suggestions", "showWhoToFollow"],
]);

/**
 * Gives a site's saved settings the names they have now; one already under its name stays as
 * it is, and so does anything that is not an object, left for the schema to refuse.
 *
 *   { grayscale: true }           → { grayscaleThumbnails: true }
 *   { grayscaleThumbnails: true } → { grayscaleThumbnails: true }
 */
function renameOldSettings(saved: unknown): unknown {
	if (!isPlainObject(saved)) return saved;
	return mapKeys(saved, (name) => SETTING_BY_OLD_NAME.get(name) ?? name);
}

/** What Xcontrol changes on YouTube, each a switch the user turns on or off in the popup. */
const YouTubeSettingsSchema = z.preprocess(
	renameOldSettings,
	z.strictObject({
		/** Whether every thumbnail shows in grey rather than colour: experimental, so off until on. */
		grayscaleThumbnails: z.boolean().default(false),
		/** Whether videos show only their title and channel, wherever listed: off until on. */
		hideThumbnails: z.boolean().default(false),
		/** Whether a video's preview plays as the pointer rests on its thumbnail: off until on. */
		playPreviewsOnHover: z.boolean().default(false),
	}),
);

/**
 * Which sections of X's right column show, each a switch the user turns on or off in the
 * popup: every one is hidden until its switch is on.
 */
const XSettingsSchema = z.preprocess(
	renameOldSettings,
	z.strictObject({
		/** Whether "Today's News" shows, X's list of news stories. */
		showTodaysNews: z.boolean().default(false),
		/** Whether "What's happening" shows, X's list of trending topics. */
		showWhatsHappening: z.boolean().default(false),
		/** Whether "Who to follow" shows, the accounts X suggests. */
		showWhoToFollow: z.boolean().default(false),
	}),
);

/**
 * The user's settings, as stored, by site. A setting never saved reads as its default, so
 * nothing saved yet (a fresh install), and settings saved before a new one or a new site
 * existed, both parse, as do settings saved under their old names; anything else (an unknown
 * key, a wrong type) does not. For YouTube's:
 *
 *   undefined                             → { youtube: { hideThumbnails: false, … }, … }
 *   { youtube: { hideThumbnails: true } }  → { youtube: { hideThumbnails: true, … }, … }
 *   { youtube: { hideThumbnails: "on" } }  → fails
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
 *   undefined                            → { x: { showWhoToFollow: false, … }, … }
 *   { x: { showWhoToFollow: true } }     → { x: { showWhoToFollow: true, … }, … }
 *   { x: { suggestions: true } }, as old → { x: { showWhoToFollow: true, … }, … }
 *   "garbage"                            → { x: { showWhoToFollow: false, … }, … }
 */
export function readSettings(stored: unknown): Settings {
	const parsed = SettingsSchema.safeParse(stored);
	if (parsed.success) return parsed.data;
	return SettingsSchema.parse(undefined);
}
