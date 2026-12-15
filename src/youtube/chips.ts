/**
 * The label of search's filter chip that lists only Shorts. A chip carries nothing else telling
 * them apart, so this is how it is found; YouTube keeps the name "Shorts" in most languages.
 */
const SHORTS_CHIP_LABEL = "Shorts";

/** The attribute marking a chip as the Shorts one, hidden by youtube/shorts.css. */
const SHORTS_CHIP_ATTRIBUTE = "data-xcontrol-shorts";

/** YouTube's filter chips, as on search's row (All, Shorts, Videos, Unwatched…). */
const CHIP_SELECTOR = "yt-chip-cloud-chip-renderer";

/**
 * Hides search's "Shorts" filter chip, now and whenever YouTube draws one again: it marks the
 * chip, and the injected stylesheet hides what is marked. YouTube reuses a chip for another
 * label as it moves between pages, so every chip is checked again each time, not once.
 *
 * Changes to the page come in bursts; they are checked at most once a frame, just before
 * the browser draws, so a chip never shows for a frame.
 */
export function hideShortsChips(): void {
	let scheduled = false;
	const observer = new MutationObserver(() => {
		if (scheduled) return;
		scheduled = true;
		requestAnimationFrame(() => {
			scheduled = false;
			markShortsChips();
		});
	});
	observer.observe(document.documentElement, { childList: true, subtree: true });
}

/** Marks each chip labelled "Shorts" and unmarks every other, a chip reused for "Videos" too. */
function markShortsChips(): void {
	for (const chip of document.querySelectorAll(CHIP_SELECTOR)) {
		chip.toggleAttribute(SHORTS_CHIP_ATTRIBUTE, chip.textContent.trim() === SHORTS_CHIP_LABEL);
	}
}
