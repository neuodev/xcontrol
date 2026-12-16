import { isRecentPressOn, type Press } from "@/facebook/press";

/**
 * The script that keeps Facebook's videos from playing on their own, run in the page's own
 * world (manifest.json, `"world": "MAIN"`) as it starts loading, before any of Facebook's
 * code: Facebook starts a video by calling its `play()`, which a script in the extension's
 * separate world could not replace. Bundled into one file of its own (vite.config.ts,
 * `contentScripts`); it uses none of Chrome's APIs, which this world has none of.
 */

/** The attribute on a video the user started, which may then play on (buffering, scrolling). */
const STARTED_ATTRIBUTE = "data-xcontrol-started";

/** The keys that press a focused button, as a click does: Enter and Space. */
const PRESS_KEYS = ["Enter", " "];

/** Why a video was refused, in the error its `play()` rejects with, read only in DevTools. */
const REFUSAL = "Xcontrol: a video on Facebook plays only once pressed";

/** The user's last press on the page, by pointer or key, or `null` before the first. */
let lastPress: Press | null = null;

/** Remembers a press of the mouse, a finger or a pen, where it fell. */
function recordPointerPress(event: PointerEvent): void {
	lastPress = { x: event.clientX, y: event.clientY, time: event.timeStamp };
}

/**
 * Remembers Enter or Space pressed on a focused control (the player's play button), as a press
 * at the control's centre. A key pressed with nothing focused (Space scrolling the page) is no
 * press on anything.
 */
function recordKeyPress(event: KeyboardEvent): void {
	if (!PRESS_KEYS.includes(event.key)) return;
	if (!(event.target instanceof Element)) return;
	if (event.target === document.body || event.target === document.documentElement) return;
	const box = event.target.getBoundingClientRect();
	const centre = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
	lastPress = { ...centre, time: event.timeStamp };
}

/**
 * Whether a media element may play now, marking a video the user just started so it may go on.
 *
 * Rules:
 * - Sound (`<audio>`: a message's tone) and a camera's stream (a `MediaStream`: a Messenger
 *   call) play.
 * - A video the user started plays on, until its source changes (`forgetStart`).
 * - Any other video plays only if the user pressed on it a moment ago (`isRecentPressOn`),
 *   wherever it streams from: Facebook's own videos come through `srcObject` too (a media
 *   source fed by a worker, with no `src`), as found on the live site in December 2026.
 */
function admitPlay(media: HTMLMediaElement): boolean {
	if (!(media instanceof HTMLVideoElement)) return true;
	if (media.srcObject instanceof MediaStream) return true;
	if (media.hasAttribute(STARTED_ATTRIBUTE)) return true;
	const box = media.getBoundingClientRect();
	if (!isRecentPressOn({ press: lastPress, box, now: performance.now() })) return false;
	media.setAttribute(STARTED_ATTRIBUTE, "");
	return true;
}

/**
 * Replaces every media element's `play()` with one that refuses a video the user did not
 * press, as Chrome refuses media it may not autoplay: its promise rejects with a
 * `NotAllowedError`, which Facebook already handles by showing the video paused, its play
 * button over it.
 */
function refuseUnpressedPlay(): void {
	const play = HTMLMediaElement.prototype.play;
	HTMLMediaElement.prototype.play = function playIfAdmitted(this: HTMLMediaElement) {
		if (!admitPlay(this)) return Promise.reject(new DOMException(REFUSAL, "NotAllowedError"));
		return play.call(this);
	};
}

/** Pauses a video that started without `play()` (an `autoplay` attribute) and is not admitted. */
function pauseUnadmitted(event: Event): void {
	if (!(event.target instanceof HTMLMediaElement)) return;
	if (admitPlay(event.target)) return;
	event.target.pause();
}

/**
 * Forgets that the user started a video once its source changes (`emptied`), as Facebook
 * reuses a player for the next video: that one waits for its own press.
 */
function forgetStart(event: Event): void {
	if (!(event.target instanceof HTMLVideoElement)) return;
	event.target.removeAttribute(STARTED_ATTRIBUTE);
}

/**
 * Keeps every video on Facebook still until the user presses it. Its listeners are on the
 * window in the capture phase, ahead of Facebook's own, and media events, which never bubble,
 * still pass the window on their way down to the video.
 */
function blockAutoplay(): void {
	refuseUnpressedPlay();
	window.addEventListener("pointerdown", recordPointerPress, { capture: true });
	window.addEventListener("keydown", recordKeyPress, { capture: true });
	window.addEventListener("play", pauseUnadmitted, { capture: true });
	window.addEventListener("emptied", forgetStart, { capture: true });
}

blockAutoplay();
