/** YouTube's domain: the site itself, and its subdomains (www, m), each a host ending in it. */
const YOUTUBE_DOMAIN = "youtube.com";

/** The path the Shorts feed lives at, every Short at a path below it (`/shorts/<id>`). */
const SHORTS_PATH = "/shorts";

/**
 * Whether a URL is YouTube Shorts: the Shorts feed, or a single Short.
 *
 * Rules:
 * - The host is youtube.com or one of its subdomains (www.youtube.com, m.youtube.com), never
 *   another site whose name merely ends the same (notyoutube.com).
 * - The path is `/shorts` itself, or any path below it (`/shorts/<id>`); a path that merely
 *   starts with the same letters (`/shortsfan`) is not Shorts.
 *
 * Examples:
 *
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ?feature=share → true
 *   https://m.youtube.com/shorts                              → true
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ               → false
 *   https://www.youtube.com/shortsfan                         → false
 *   https://example.com/shorts/dQw4w9WgXcQ                    → false
 */
export function isShorts(url: URL): boolean {
	return isYouTubeHost(url.hostname) && isShortsPath(url.pathname);
}

/** Whether a host is YouTube's: `youtube.com` or a subdomain of it, not `notyoutube.com`. */
function isYouTubeHost(hostname: string): boolean {
	return hostname === YOUTUBE_DOMAIN || hostname.endsWith(`.${YOUTUBE_DOMAIN}`);
}

/** Whether a path is the Shorts feed or a Short: `/shorts`, `/shorts/`, `/shorts/<id>`. */
function isShortsPath(pathname: string): boolean {
	return pathname === SHORTS_PATH || pathname.startsWith(`${SHORTS_PATH}/`);
}
