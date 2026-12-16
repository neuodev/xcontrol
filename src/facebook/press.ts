/**
 * How long a press on a video lets it start, in milliseconds: Facebook fetches a video once it
 * is pressed and only then plays it, which takes a moment on a slow connection. The same
 * window Chrome gives a click to start media with sound.
 */
const PRESS_STARTS_PLAY_WITHIN_MS = 5_000;

/** A press on the page: where, in the viewport's pixels, and when, in ms since it opened. */
export type Press = { x: number; y: number; time: number };

/** A box on the page in the viewport's pixels, as `getBoundingClientRect()` gives it. */
export type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Whether the last press was on a box, recently enough to start what it shows.
 *
 * Rules:
 * - There was a press, no more than PRESS_STARTS_PLAY_WITHIN_MS before now.
 * - It fell inside the box, its edges included.
 *
 * Examples, for a video at { left: 0, top: 100, right: 500, bottom: 380 }, now 10 000 ms:
 *
 *   { x: 250, y: 240, time: 9 000 } → true   (on the video, a second ago)
 *   { x: 250, y: 240, time: 4 000 } → false  (on the video, but six seconds ago)
 *   { x: 250, y: 420, time: 9 900 } → false  (below it: the post's Like button)
 *   null                            → false  (no press since the page opened)
 */
export function isRecentPressOn(input: { press: Press | null; box: Box; now: number }): boolean {
	if (input.press === null) return false;
	if (input.now - input.press.time > PRESS_STARTS_PLAY_WITHIN_MS) return false;
	const insideWidth = input.press.x >= input.box.left && input.press.x <= input.box.right;
	const insideHeight = input.press.y >= input.box.top && input.press.y <= input.box.bottom;
	return insideWidth && insideHeight;
}
