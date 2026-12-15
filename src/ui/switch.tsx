import { cva } from "class-variance-authority";

/**
 * DESIGN.md's switch track (§7): 30×20, fully rounded, the accent when on and the switch-off
 * grey when off, its colour easing over 150ms. 3px inside it hold the knob off its edge:
 * 3 + 14 + 3 = 20px tall. Focus by keyboard rings it in the accent.
 */
const track = cva(
	"inline-flex h-5 w-7.5 shrink-0 items-center rounded-full p-0.75 transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:opacity-50",
	{
		variants: {
			checked: { true: "bg-accent", false: "bg-switch-off" },
		},
	},
);

/**
 * The switch's 14px knob, white on either track, sliding from left (off) to right (on):
 * 30 − 2 × 3 − 14 = 10px of travel.
 */
const knob = cva(
	"size-3.5 rounded-full bg-on-accent shadow-whisper transition-transform duration-150 motion-reduce:transition-none",
	{
		variants: {
			checked: { true: "translate-x-2.5", false: "translate-x-0" },
		},
	},
);

/**
 * A switch turning one setting on or off at once, with no save button: a button with the
 * `switch` role, read out as on or off, named by the text beside it (`labelledBy`, the id of
 * that text) and described by the line under it (`describedBy`), if any.
 *
 *   Grayscale thumbnails        (●○)  off
 *   Grayscale thumbnails        (○●)  on
 */
export function Switch({
	checked,
	onToggle,
	labelledBy,
	describedBy,
}: {
	checked: boolean;
	/** Called with the state it asks for: the opposite of `checked`. */
	onToggle: (checked: boolean) => void;
	labelledBy: string;
	describedBy?: string;
}) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-labelledby={labelledBy}
			aria-describedby={describedBy}
			onClick={() => onToggle(!checked)}
			className={track({ checked })}
		>
			<span aria-hidden="true" className={knob({ checked })} />
		</button>
	);
}
