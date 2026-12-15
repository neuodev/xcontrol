/**
 * The X mark (brand/black/mark.svg) inline, in the current text colour, so it is always the
 * brand's ink in either theme: two chevrons meeting in the middle. Use this, never a hand-drawn
 * copy. `className` sizes it; keep it at 12px or more.
 */
export function Mark({ className }: { className: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 72.858 75.284"
			className={className}
			aria-hidden="true"
		>
			<path fill="currentColor" d={MARK} />
		</svg>
	);
}

/**
 * The mark's outline: each chevron a 13-unit stroke bent at 112°, its ends rounded by 0.3 of the
 * stroke, its bend by 1.6 outside and 0.6 inside (brand/README.md), 72.858 × 75.284.
 */
const MARK =
	"M1.715 3.583A3.9 3.9 0 0 0 0.67 8.999L17.089 33.272A7.8 7.8 0 0 1 17.089 42.012L0.67 66.285A3.9 3.9 0 0 0 1.715 71.701L6.022 74.614A3.9 3.9 0 0 0 11.437 73.569L27.857 49.296A20.8 20.8 0 0 0 27.857 25.988L11.437 1.715A3.9 3.9 0 0 0 6.022 0.67ZM66.836 0.67A3.9 3.9 0 0 0 61.421 1.715L45.001 25.988A20.8 20.8 0 0 0 45.001 49.296L61.421 73.569A3.9 3.9 0 0 0 66.836 74.614L71.143 71.701A3.9 3.9 0 0 0 72.188 66.285L55.769 42.012A7.8 7.8 0 0 1 55.769 33.272L72.188 8.999A3.9 3.9 0 0 0 71.143 3.583Z";

/**
 * The logo, for a header: the mark as the capital X of "Xcontrol", then "control" in the
 * heading's own type, both in the ink. The mark stands as tall as the letters' capitals
 * (0.7em, Geist's cap height), so the two read as one word; screen readers read "Xcontrol".
 *
 *   ⟩⟨control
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
