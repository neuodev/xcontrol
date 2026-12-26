import { useId } from "react";

import { Skeleton } from "@/ui/skeleton";
import { Switch } from "@/ui/switch";

/**
 * The row turning one setting on and off: its title, a line on what it does, and the switch at
 * its end; a 60px row, 16px in.
 *
 *   Grayscale thumbnails             (●○)
 *   Experimental. Every thumbnail grey…
 */
export function SettingRow({
	title,
	description,
	checked,
	onToggle,
}: {
	title: string;
	description: string;
	/** Whether the setting is on. */
	checked: boolean;
	/** Called with the state the switch asks for: the opposite of `checked`. */
	onToggle: (checked: boolean) => void;
}) {
	const titleId = useId();
	const descriptionId = useId();
	return (
		<div className="flex min-h-15 items-center gap-4 p-4">
			<div className="flex min-w-0 flex-1 flex-col gap-0.5">
				<p id={titleId} className="text-label-sm text-ink">
					{title}
				</p>
				<p id={descriptionId} className="text-meta text-mute">
					{description}
				</p>
			</div>
			<Switch
				checked={checked}
				onToggle={onToggle}
				labelledBy={titleId}
				describedBy={descriptionId}
			/>
		</div>
	);
}

/** A setting's row while the settings load: its title, its line and its switch, as blocks. */
export function SettingSkeleton() {
	return (
		<div className="flex min-h-15 items-center gap-4 p-4">
			<div className="flex flex-1 flex-col gap-1.5">
				<Skeleton className="h-3.5 w-36" label="Loading your settings" />
				<Skeleton className="h-3 w-56" />
			</div>
			<Skeleton className="h-5 w-7.5" />
		</div>
	);
}
