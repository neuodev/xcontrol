import type { ReactNode } from "react";

/**
 * DESIGN.md's icon button (§7): a 28×28 pill holding a 16px icon in the tertiary grey, for
 * every action but a page's one primary one. Hover washes it in the hover grey and darkens its
 * icon. `label` names it to screen readers and shows as its tooltip.
 *
 *   (×)  label "Dismiss"
 */
export function IconButton({
	label,
	icon,
	onClick,
}: {
	label: string;
	icon: ReactNode;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			onClick={onClick}
			className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-fg-tertiary transition-colors duration-150 hover:bg-hairline-soft hover:text-fg-secondary [&>svg]:size-4"
		>
			{icon}
		</button>
	);
}
