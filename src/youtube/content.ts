import type { Settings } from "@/settings/schema";
import { loadSettings, watchSettings } from "@/settings/storage";
import { hideShortsChips } from "@/youtube/chips";
import { openVideosInTheater } from "@/youtube/theater";

/**
 * The script Chrome runs in every youtube.com page as it starts loading (manifest.json,
 * content_scripts), beside the stylesheets that hide Shorts and recommendations and grey
 * thumbnails. Bundled into
 * one file of its own (vite.config.ts, `contentScripts`), as Chrome can't load a module here.
 */

/** The attribute on <html> that turns every thumbnail grey (youtube/thumbnails.css). */
const GRAYSCALE_ATTRIBUTE = "data-xcontrol-grayscale";

/**
 * Applies the user's YouTube settings to the page: grey thumbnails while `grayscale` is on.
 *
 *   { youtube: { grayscale: true } }  → <html data-xcontrol-grayscale>
 *   { youtube: { grayscale: false } } → <html>
 */
function applySettings(settings: Settings): void {
	document.documentElement.toggleAttribute(GRAYSCALE_ATTRIBUTE, settings.youtube.grayscale);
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
void followSettings();
