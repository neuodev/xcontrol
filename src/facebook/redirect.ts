import { isBlockedPage } from "@/facebook/pages";
import { redirectHome } from "@/redirect";

/**
 * The navigations Chrome wakes the service worker for: those to a Facebook page whose path
 * holds `/reel` (a reel, the Reels tab, a profile's reels), or starts with `/watch` (the Video
 * feed) or `/stories` (a story). Chrome's filter is looser than the rule (`/reelsfan`,
 * `/watch/?v=<id>` pass it), so `isBlockedPage` still decides.
 */
const BLOCKED_NAVIGATIONS = {
	url: [
		{ hostSuffix: "facebook.com", pathContains: "/reel" },
		{ hostSuffix: "facebook.com", pathPrefix: "/watch" },
		{ hostSuffix: "facebook.com", pathPrefix: "/stories" },
	],
};

/**
 * Sends every tab that lands on Facebook's Reels, Video feed or a story to the home page of
 * the same Facebook host, whether it loads the page or moves to it within Facebook (see
 * `redirectHome`).
 *
 *   https://www.facebook.com/reel/1146615314655077 → https://www.facebook.com/
 *   https://www.facebook.com/watch/?ref=tab        → https://www.facebook.com/
 *   https://www.facebook.com/stories/108374/       → https://www.facebook.com/
 */
export function redirectBlockedPages(): void {
	redirectHome({
		name: "Facebook's Reels, Video feed or stories",
		navigations: BLOCKED_NAVIGATIONS,
		isBlocked: isBlockedPage,
	});
}
