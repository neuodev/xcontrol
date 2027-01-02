import type { Settings } from "@/settings/schema";
import { followSettings } from "@/settings/storage";
import { hideShortsChips } from "@/youtube/chips";
import { blockHoverPreviews, PREVIEWS_ATTRIBUTE } from "@/youtube/previews";
import { openVideosInTheater } from "@/youtube/theater";

/**
 * The script Chrome runs in every youtube.com page as it starts loading (manifest.json,
 * content_scripts), beside the stylesheets that hide Shorts and recommendations, grey
 * thumbnails and collapse video cards. Bundled into one file of its own (vite.config.ts,
 * `contentScripts`), as Chrome can't load a module here.
 */

/** The attribute on <html> that turns every thumbnail grey (youtube/thumbnails.css). */
const GRAYSCALE_ATTRIBUTE = "data-xcontrol-grayscale";

/** The attribute on <html> that collapses video cards to title and channel (youtube/cards.css). */
const HIDE_THUMBNAILS_ATTRIBUTE = "data-xcontrol-hide-thumbnails";

/**
 * Applies the user's YouTube settings to the page, each as an attribute on <html>:
 * - grey thumbnails while `grayscaleThumbnails` is on;
 * - the home page's video cards down to title and channel while `hideThumbnails` is on;
 * - previews playing on hover while `playPreviewsOnHover` is on, and blocked while it is off.
 *
 *   { youtube: { grayscaleThumbnails: true, hideThumbnails: false, playPreviewsOnHover: false } }
 *     → <html data-xcontrol-grayscale>
 *   { youtube: { grayscaleThumbnails: false, hideThumbnails: true, playPreviewsOnHover: true } }
 *     → <html data-xcontrol-hide-thumbnails data-xcontrol-previews>
 */
function applySettings(settings: Settings): void {
	const root = document.documentElement;
	root.toggleAttribute(GRAYSCALE_ATTRIBUTE, settings.youtube.grayscaleThumbnails);
	root.toggleAttribute(HIDE_THUMBNAILS_ATTRIBUTE, settings.youtube.hideThumbnails);
	root.toggleAttribute(PREVIEWS_ATTRIBUTE, settings.youtube.playPreviewsOnHover);
}

// The search's Shorts filter chip has nothing a stylesheet can match, so it is found here.
hideShortsChips();
// Every video opens in theater mode, with no recommendations beside it.
openVideosInTheater();
// Hovering a thumbnail plays no preview, unless the user turned previews on. Added as the
// page starts, so it listens before any of YouTube's own code does.
blockHoverPreviews();
// A switch turned in the popup shows at once on every open YouTube tab.
void followSettings(applySettings);
