/** The path of YouTube's watch page, where a video plays: `/watch?v=<id>`. */
const WATCH_PATH = "/watch";

/**
 * The event YouTube fires on the document once a video's player is ready, on a fresh load and
 * on each move to another video within YouTube alike. Pressing theater mode any earlier (as
 * the page shows, `yt-navigate-finish`) is ignored, as found on the live site in December 2026.
 */
const PLAYER_READY_EVENT = "yt-player-updated";

/** The watch page's layout, which carries `theater` while in theater mode, and the video's id. */
const WATCH_LAYOUT_SELECTOR = "ytd-watch-flexy";

/** The player's theater mode button, in every language (its key is "t"). */
const THEATER_BUTTON_SELECTOR = ".ytp-size-button";

/**
 * Opens every video in theater mode: the player across the page's width, the list of
 * recommendations off the side (youtube/recommendations.css hides it altogether). It presses
 * YouTube's own theater button, so YouTube lays the page out and remembers it as ever.
 *
 * Once per video: leaving theater mode by hand keeps that video as the user set it, and the
 * next video opens in theater mode again.
 */
export function openVideosInTheater(): void {
	let pressedForVideo: string | null = null;
	document.addEventListener(PLAYER_READY_EVENT, () => {
		const layout = document.querySelector(WATCH_LAYOUT_SELECTOR);
		if (location.pathname !== WATCH_PATH || layout === null) return;
		if (layout.hasAttribute("theater")) return;
		const video = layout.getAttribute("video-id");
		if (video === pressedForVideo) return;
		pressedForVideo = video;
		document.querySelector<HTMLElement>(THEATER_BUTTON_SELECTOR)?.click();
	});
}
