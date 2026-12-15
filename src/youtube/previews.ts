/**
 * The attribute on <html> that lets previews play on hover while present (content.ts sets it
 * from the user's setting). Absent until the settings load, so previews never start before.
 */
export const PREVIEWS_ATTRIBUTE = "data-xcontrol-previews";

/**
 * What YouTube starts a preview on: a video's card (home, search, a channel's videos) and its
 * thumbnail, in its older and newer markup, as found on the live site in December 2026.
 */
const VIDEO_CARD_SELECTOR =
	"ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model, ytd-thumbnail, yt-thumbnail-view-model";

/** The pointer's moves YouTube listens to, to start a preview once it rests on a card. */
const HOVER_EVENTS = [
	"mouseover",
	"mouseenter",
	"mousemove",
	"pointerover",
	"pointerenter",
	"pointermove",
] as const;

/**
 * Keeps videos from playing their preview as the pointer rests on their thumbnail, while the
 * user has previews off: the pointer's moves over a video card never reach YouTube's code,
 * so it never starts one, nor loads it. What a card shows on hover by its stylesheet stays,
 * and clicks are untouched, so a thumbnail still opens its video.
 *
 * It listens on the window, in the capture phase, before any of YouTube's own listeners,
 * which are all added after this script starts (`document_start`). Each move checks the
 * setting anew, so turning previews on or off applies at once.
 */
export function blockHoverPreviews(): void {
	for (const type of HOVER_EVENTS) {
		window.addEventListener(type, stopOverVideoCard, { capture: true });
	}
}

/** Stops a pointer move over a video card from going further, unless previews are on. */
function stopOverVideoCard(event: Event): void {
	if (document.documentElement.hasAttribute(PREVIEWS_ATTRIBUTE)) return;
	if (!(event.target instanceof Element)) return;
	if (event.target.closest(VIDEO_CARD_SELECTOR) === null) return;
	event.stopImmediatePropagation();
}
