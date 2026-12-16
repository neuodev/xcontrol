import { isBlockedPage } from "@/facebook/pages";
import { redirectHome } from "@/redirect";

/**
 * The navigations Chrome wakes the service worker for: those to a Facebook page whose path
 * holds `/reel` (a reel, the Reels tab, a profile's reels) or starts with `/watch` (the Video
 * feed). Chrome's filter is looser than the rule (`/reelsfan`, `/watch/?v=<id>` pass it), so
 * `isBlockedPage` still decides.
 */
const BLOCKED_NAVIGATIONS = {
	url: [
		{ hostSuffix: "facebook.com", pathContains: "/reel" },
		{ hostSuffix: "facebook.com", pathPrefix: "/watch" },
	],
};

/**
 * Sends every tab that lands on Facebook's Reels or Video feed to the home page of the same
 * Facebook host, whether it loads the page or moves to it within Facebook (see `redirectHome`).
 *
 *   https://www.facebook.com/reel/1146615314655077 → https://www.facebook.com/
 *   https://www.facebook.com/watch/?ref=tab        → https://www.facebook.com/
 */
export function redirectReelsAndVideos(): void {
	redirectHome({
		name: "Facebook's Reels or Video feed",
		navigations: BLOCKED_NAVIGATIONS,
		isBlocked: isBlockedPage,
	});
}
