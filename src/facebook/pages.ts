/** Facebook's domain: the site itself, and its subdomains (www, m, web), each a host ending in it. */
const FACEBOOK_DOMAIN = "facebook.com";

/**
 * The path segments that open Reels: a single reel (`/reel/<id>`), the Reels tab
 * (`/reel/?s=tab`), a profile's reels (`/<name>/reels/`) and search's (`/search/reels/`).
 */
const REELS_SEGMENTS = ["reel", "reels"];

/** The first path segment of the Video tab's feed (`/watch/`, `/watch/live/`, `/watch/saved/`). */
const VIDEO_FEED_SEGMENT = "watch";

/** The query parameter naming one video on a watch page (`/watch/?v=<id>`). */
const VIDEO_PARAMETER = "v";

/**
 * The first path segment of stories: a story (`/stories/<id>/`), or making one
 * (`/stories/create/`).
 */
const STORIES_SEGMENT = "stories";

/**
 * Whether a URL is a Facebook page the user never sees: Reels, the Video tab's feed, or a story.
 *
 * Rules:
 * - The host is facebook.com or one of its subdomains (www.facebook.com, m.facebook.com), never
 *   another site whose name merely ends the same (notfacebook.com).
 * - Reels: any segment of the path is `reel` or `reels`, whatever else it holds; a segment
 *   merely starting the same (`/reelsfan`) is not Reels.
 * - The Video feed: the path starts with the `watch` segment, unless it names one video (`v`),
 *   which is how a video shared in the feed opens, and stays reachable.
 * - Stories: the path starts with the `stories` segment.
 *
 * Examples:
 *
 *   https://www.facebook.com/reel/1146615314655077/?s=ifu → true
 *   https://www.facebook.com/reel/?s=tab                  → true
 *   https://www.facebook.com/zuck/reels/                  → true
 *   https://www.facebook.com/watch/?ref=tab               → true
 *   https://www.facebook.com/stories/108374/UzpfSVNDOjE/  → true
 *   https://www.facebook.com/watch/?v=1234567890          → false
 *   https://www.facebook.com/reelsfan                     → false
 *   https://example.com/reel/1146615314655077             → false
 */
export function isBlockedPage(url: URL): boolean {
	if (!isFacebookHost(url.hostname)) return false;
	const segments = url.pathname.split("/");
	if (segments.at(1) === STORIES_SEGMENT) return true;
	return isReels(segments) || isVideoFeed({ segments, search: url.searchParams });
}

/** Whether a host is Facebook's: `facebook.com` or a subdomain of it, not `notfacebook.com`. */
function isFacebookHost(hostname: string): boolean {
	return hostname === FACEBOOK_DOMAIN || hostname.endsWith(`.${FACEBOOK_DOMAIN}`);
}

/** Whether a path's segments open Reels: `["", "reel", "123", ""]` → true. */
function isReels(segments: string[]): boolean {
	return segments.some((segment) => REELS_SEGMENTS.includes(segment));
}

/**
 * Whether a path opens the Video tab's feed rather than one video, from its segments (the first
 * one empty, before the path's leading slash) and its query.
 *
 *   ["", "watch", ""] and ?ref=tab → true
 *   ["", "watch", ""] and ?v=123   → false
 */
function isVideoFeed(path: { segments: string[]; search: URLSearchParams }): boolean {
	if (path.segments.at(1) !== VIDEO_FEED_SEGMENT) return false;
	return !path.search.has(VIDEO_PARAMETER);
}
