import { redirectHome } from "@/redirect";
import { isShorts } from "@/youtube/shorts";

/**
 * The navigations Chrome wakes the service worker for: those to a YouTube page under /shorts.
 * Chrome's filter is looser than the rule (`/shortsfan` passes it), so `isShorts` still decides.
 */
const SHORTS_NAVIGATIONS = { url: [{ hostSuffix: "youtube.com", pathPrefix: "/shorts" }] };

/**
 * Sends every tab that lands on YouTube Shorts to the home page of the same YouTube host,
 * whether it loads the page or moves to it within YouTube (see `redirectHome`).
 *
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ → https://www.youtube.com/
 *   https://m.youtube.com/shorts               → https://m.youtube.com/
 */
export function redirectShorts(): void {
	redirectHome({ name: "YouTube Shorts", navigations: SHORTS_NAVIGATIONS, isBlocked: isShorts });
}
