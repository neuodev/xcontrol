import type { Settings } from "@/settings/schema";
import { loadSettings, watchSettings } from "@/settings/storage";
import { hideShortsChips } from "@/youtube/chips";
import { blockHoverPreviews, PREVIEWS_ATTRIBUTE } from "@/youtube/previews";
import { openVideosInTheater } from "@/youtube/theater";

/**
 * The script Chrome runs in every youtube.com page as it starts loading (manifest.json,
 * content_scripts), beside the stylesheets that hide Shorts and recommendations and grey
 * thumbnails. Bundled into one file of its own (vite.config.ts, `contentScripts`), as Chrome
 * can't load a module here.
 */

/** The attribute on <html> that turns every thumbnail grey (youtube/thumbnails.css). */
const GRAYSCALE_ATTRIBUTE = "data-xcontrol-grayscale";

/**
 * Applies the user's YouTube settings to the page, each as an attribute on <html>:
 * - grey thumbnails while `grayscale` is on;
 * - previews playing on hover while `previews` is on, and blocked while it is off.
 *
 *   { youtube: { grayscale: true, previews: false } } → <html data-xcontrol-grayscale>
 *   { youtube: { grayscale: false, previews: true } } → <html data-xcontrol-previews>
 */
function applySettings(settings: Settings): void {
	const root = document.documentElement;
	root.toggleAttribute(GRAYSCALE_ATTRIBUTE, settings.youtube.grayscale);
	root.toggleAttribute(PREVIEWS_ATTRIBUTE, settings.youtube.previews);
}

/**
 * Applies the settings now, then again each time they change, from the popup, so a switch
 * shows at once on every open YouTube tab. It watches before it loads, so a change saved
 * while loading is not missed.
 */
async function followSettings(): Promise<void> {
	watchSettings(applySettings);
	applySettings(await loadSettings());
}

// The search's Shorts filter chip has nothing a stylesheet can match, so it is found here.
hideShortsChips();
// Every video opens in theater mode, with no recommendations beside it.
openVideosInTheater();
// Hovering a thumbnail plays no preview, unless the user turned previews on. Added as the
// page starts, so it listens before any of YouTube's own code does.
blockHoverPreviews();
void followSettings();
