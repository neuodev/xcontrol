import { useId } from "react";

import type { Settings } from "@/settings/schema";
import { Skeleton } from "@/ui/skeleton";
import { Switch } from "@/ui/switch";

/** YouTube's settings, each turned on or off by a switch: `grayscale`, `previews`. */
type YouTubeSetting = keyof Settings["youtube"];

/**
 * What Xcontrol changes on YouTube, under the site's name: a settings card (DESIGN.md §7), one
 * row per setting, a hairline between rows. Each row's skeleton, in the same shape, until the
 * settings first load.
 *
 *   YouTube
 *   ┌───────────────────────────────────────┐
 *   │ Grayscale thumbnails             (●○) │
 *   │ Experimental. Every thumbnail grey…   │
 *   ├───────────────────────────────────────┤
 *   │ Play previews on hover           (●○) │
 *   │ A video's preview plays as you rest…  │
 *   └───────────────────────────────────────┘
 */
export function YouTube({
	settings,
	onSave,
}: {
	/** The settings shown, `null` until they first load. */
	settings: Settings | null;
	/** Saves the settings given in place of these. */
	onSave: (settings: Settings) => void;
}) {
	return (
		<section className="flex flex-col gap-2">
			<h2 className="text-eyebrow text-mute">YouTube</h2>
			<div className="divide-y divide-divider rounded-md bg-raised shadow-ring">
				<SettingRow
					setting="grayscale"
					title="Grayscale thumbnails"
					description="Experimental. Every thumbnail shows in grey, so fewer of them catch your eye."
					settings={settings}
					onSave={onSave}
				/>
				<SettingRow
					setting="previews"
					title="Play previews on hover"
					description="A video's preview plays as you rest the pointer on its thumbnail."
					settings={settings}
					onSave={onSave}
				/>
			</div>
		</section>
	);
}

/**
 * The row turning one YouTube setting on and off: its title, a line on what it does, and the
 * switch at its end; a 60px row, 16px in. Its skeleton until the settings load.
 */
function SettingRow({
	setting,
	title,
	description,
	settings,
	onSave,
}: {
	setting: YouTubeSetting;
	title: string;
	description: string;
	settings: Settings | null;
	onSave: (settings: Settings) => void;
}) {
	const titleId = useId();
	const descriptionId = useId();
	if (settings === null) return <RowSkeleton />;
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
				checked={settings.youtube[setting]}
				onToggle={(checked) =>
					onSave({ ...settings, youtube: { ...settings.youtube, [setting]: checked } })
				}
				labelledBy={titleId}
				describedBy={descriptionId}
			/>
		</div>
	);
}

/** A setting's row while the settings load: its title, its line and its switch, as blocks. */
function RowSkeleton() {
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
