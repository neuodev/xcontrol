import { SettingRow, SettingSkeleton } from "@/popup/setting";
import { Site } from "@/popup/site";
import type { Settings } from "@/settings/schema";

/** YouTube's settings, each turned on or off by a switch: `hideThumbnails`, for one. */
type YouTubeSetting = keyof Settings["youtube"];

/**
 * What Xcontrol changes on YouTube: its card, one row per setting. Each row's skeleton, in the
 * same shape, until the settings first load.
 *
 *   YouTube
 *   ┌───────────────────────────────────────┐
 *   │ Grayscale thumbnails             (●○) │
 *   │ Experimental. Every thumbnail grey…   │
 *   ├───────────────────────────────────────┤
 *   │ Hide thumbnails                  (●○) │
 *   │ Each video shows only its title and…  │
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
		<Site name="YouTube">
			<YouTubeRow
				setting="grayscaleThumbnails"
				title="Grayscale thumbnails"
				description="Experimental. Every thumbnail shows in grey, so fewer of them catch your eye."
				settings={settings}
				onSave={onSave}
			/>
			<YouTubeRow
				setting="hideThumbnails"
				title="Hide thumbnails"
				description="Each video shows only its title and channel, wherever YouTube lists it."
				settings={settings}
				onSave={onSave}
			/>
			<YouTubeRow
				setting="playPreviewsOnHover"
				title="Play previews on hover"
				description="A video's preview plays as you rest the pointer on its thumbnail."
				settings={settings}
				onSave={onSave}
			/>
		</Site>
	);
}

/** The row turning one YouTube setting on and off; its skeleton until the settings load. */
function YouTubeRow({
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
	if (settings === null) return <SettingSkeleton />;
	return (
		<SettingRow
			title={title}
			description={description}
			checked={settings.youtube[setting]}
			onToggle={(checked) =>
				onSave({ ...settings, youtube: { ...settings.youtube, [setting]: checked } })
			}
		/>
	);
}
