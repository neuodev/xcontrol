/**
 * The X mark (brand/black/mark.svg) inline, in the current text colour, so it is always the
 * brand's ink in either theme: a chevron and a curve meeting in the middle, an X whose right
 * half bows into a c. Use this, never a hand-drawn copy. `className` sizes it; keep it at 12px
 * or more.
 */
export function Mark({ className }: { className: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 70.568 75.284"
			className={className}
			aria-hidden="true"
		>
			<path fill="currentColor" d={MARK} />
		</svg>
	);
}

/**
 * The mark's outline, 70.568 × 75.284 (brand/README.md):
 * - the left chevron, the family's own: a 13-unit stroke bent at 112°, its ends rounded by 0.3
 *   of the stroke, its bend by 1.6 outside and 0.6 inside;
 * - the right half, Xcontrol's own: a 13-unit arc of radius 36.747 bowing 21.06 units from its
 *   ends to its apex, its ends cut square and rounded as the chevron's are, 10 units clear of it.
 */
const MARK =
	"M1.715 3.583A3.9 3.9 0 0 0 0.67 8.999L17.089 33.272A7.8 7.8 0 0 1 17.089 42.012L0.67 66.285A3.9 3.9 0 0 0 1.715 71.701L6.022 74.614A3.9 3.9 0 0 0 11.437 73.569L27.857 49.296A20.8 20.8 0 0 0 27.857 25.988L11.437 1.715A3.9 3.9 0 0 0 6.022 0.67ZM62.43 0.556A43.247 43.247 0 0 0 62.43 74.728A3.9 3.9 0 0 0 67.963 73.049L70.195 68.319A3.9 3.9 0 0 0 68.725 63.341A30.247 30.247 0 0 1 68.725 11.943A3.9 3.9 0 0 0 70.195 6.965L67.963 2.235A3.9 3.9 0 0 0 62.43 0.556Z";

/**
 * The logo, for a header: the mark as the capital X of "Xcontrol", then "control" in the
 * heading's own type, both in the ink. The mark stands as tall as the letters' capitals
 * (0.7em, Geist's cap height), so the two read as one word; screen readers read "Xcontrol".
 *
 *   ⟩(control
 */
export function Logo() {
	return (
		<span
			role="img"
			aria-label="Xcontrol"
			className="inline-flex items-baseline gap-px text-heading-md text-ink"
		>
			<Mark className="h-[0.7em] w-auto self-center" />
			<span aria-hidden="true">control</span>
		</span>
	);
}
