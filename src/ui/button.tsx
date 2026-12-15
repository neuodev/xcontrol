import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * DESIGN.md's buttons (§7), as pills: 28px tall, fully rounded, 10px each side (8px on the side
 * an icon sits, as an icon's stroke sits inside its box), the label 12/500.
 *
 * `primary` is on the one accent, for the one main action on a screen; `ghost` the
 * hairline-bordered button, for everything else. Hover lightens the accent a step, and washes
 * the ghost with the hover grey. A disabled button fades to half and does not react.
 */
const button = cva(
	"h-7 cursor-pointer rounded-full px-2.5 text-button-sm transition-colors disabled:cursor-default disabled:opacity-50 has-[>svg:first-child]:ps-2 has-[>[data-lead]:first-child]:ps-2 has-[>svg:last-child]:pe-2",
	{
		variants: {
			variant: {
				primary: "bg-accent text-on-accent enabled:hover:bg-accent/85",
				ghost: "border border-hairline bg-canvas-elevated text-ink enabled:hover:bg-hairline-soft",
			},
		},
	},
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant: NonNullable<VariantProps<typeof button>["variant"]>;
	/**
	 * Waiting on what it sent (a save): it spins before its label, in its icon's place, and
	 * takes no second press until the answer is back.
	 */
	busy?: boolean;
	/** The icon before its label, 14px beside its 12px label: a screen's primary action has one. */
	icon?: ReactNode;
};

/**
 * A button that only submits a form when asked to (`type="submit"`).
 *
 *   (⏸ Pause) → (◌ Pause) while `busy`
 */
export function Button({
	variant,
	className,
	type = "button",
	busy = false,
	icon,
	disabled,
	children,
	...props
}: Props) {
	return (
		<button
			type={type}
			aria-busy={busy}
			disabled={busy || disabled}
			className={button({ variant, className })}
			{...props}
		>
			<Lead busy={busy} icon={icon} />
			{children}
		</button>
	);
}

/**
 * What goes before the label: the spinner while busy, else the icon, if any. Inline, on the
 * label's baseline; as the first child it takes the icon's narrower side padding (`button`).
 */
function Lead({ busy, icon }: { busy: boolean; icon: ReactNode }) {
	if (busy) {
		return (
			<LoaderCircle aria-hidden="true" className="me-1 inline size-3.5 animate-spin align-[-3px]" />
		);
	}
	if (icon === undefined) return null;
	return (
		<span
			aria-hidden="true"
			data-lead=""
			className="me-1 inline-flex size-3.5 align-[-3px] [&>svg]:size-3.5"
		>
			{icon}
		</span>
	);
}
