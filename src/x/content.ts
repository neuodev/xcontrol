import type { Settings } from "@/settings/schema";
import { followSettings } from "@/settings/storage";

/**
 * The script Chrome runs in every x.com page as it starts loading (manifest.json,
 * content_scripts), beside the stylesheets that hide sections of the right column
 * (x/sidebar.css) and ads (x/ads.css). Bundled into one file of its own (vite.config.ts,
 * `contentScripts`), as Chrome can't load a module here.
 */

/** The attribute on <html> that shows "Today's News" (x/sidebar.css). */
const NEWS_ATTRIBUTE = "data-xcontrol-news";

/** The attribute on <html> that shows "What's happening" (x/sidebar.css). */
const TRENDS_ATTRIBUTE = "data-xcontrol-trends";

/** The attribute on <html> that shows "Who to follow" (x/sidebar.css). */
const SUGGESTIONS_ATTRIBUTE = "data-xcontrol-suggestions";

/**
 * Applies the user's X settings to the page, each as an attribute on <html>: a section shows
 * while its attribute is there, and is hidden while it is not.
 *
 *   { x: { showTodaysNews: false, showWhatsHappening: true, showWhoToFollow: false } }
 *     → <html data-xcontrol-trends>
 */
function applySettings(settings: Settings): void {
	const root = document.documentElement;
	root.toggleAttribute(NEWS_ATTRIBUTE, settings.x.showTodaysNews);
	root.toggleAttribute(TRENDS_ATTRIBUTE, settings.x.showWhatsHappening);
	root.toggleAttribute(SUGGESTIONS_ATTRIBUTE, settings.x.showWhoToFollow);
}

// A switch turned in the popup shows at once on every open X tab.
void followSettings(applySettings);
