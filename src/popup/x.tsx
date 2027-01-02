import { SettingRow, SettingSkeleton } from "@/popup/setting";
import { Site } from "@/popup/site";
import type { Settings } from "@/settings/schema";

/** X's settings, each turned on or off by a switch: `showTodaysNews`, for one. */
type XSetting = keyof Settings["x"];

/**
 * What Xcontrol changes on X: its card, one row per section of X's right column, in the order
 * X lists them, each hidden until its switch is on. Each row's skeleton, in the same shape,
 * until the settings first load.
 *
 *   X
 *   ┌───────────────────────────────────────┐
 *   │ Show today's news                (●○) │
 *   │ The news stories beside the timeline. │
 *   ├───────────────────────────────────────┤
 *   │ Show what's happening            (●○) │
 *   │ The trending topics beside the time…  │
 *   ├───────────────────────────────────────┤
 *   │ Show who to follow               (●○) │
 *   │ The accounts X suggests beside the…   │
 *   └───────────────────────────────────────┘
 */
export function X({
	settings,
	onSave,
}: {
	/** The settings shown, `null` until they first load. */
	settings: Settings | null;
	/** Saves the settings given in place of these. */
	onSave: (settings: Settings) => void;
}) {
	return (
		<Site name="X">
			<XRow
				setting="showTodaysNews"
				title="Show today's news"
				description="The news stories beside the timeline."
				settings={settings}
				onSave={onSave}
			/>
			<XRow
				setting="showWhatsHappening"
				title="Show what's happening"
				description="The trending topics beside the timeline."
				settings={settings}
				onSave={onSave}
			/>
			<XRow
				setting="showWhoToFollow"
				title="Show who to follow"
				description="The accounts X suggests beside the timeline."
				settings={settings}
				onSave={onSave}
			/>
		</Site>
	);
}

/** The row turning one X setting on and off; its skeleton until the settings load. */
function XRow({
	setting,
	title,
	description,
	settings,
	onSave,
}: {
	setting: XSetting;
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
			checked={settings.x[setting]}
			onToggle={(checked) => onSave({ ...settings, x: { ...settings.x, [setting]: checked } })}
		/>
	);
}
