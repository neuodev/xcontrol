import { useSettings } from "@/hooks/optimistic/settings";
import { X } from "@/popup/x";
import { YouTube } from "@/popup/youtube";
import { Logo } from "@/ui/logo";
import { Spinner } from "@/ui/spinner";
import { Toasts } from "@/ui/toast";

/**
 * The popup, opened from the toolbar: the logo and the version over what Xcontrol controls,
 * site by site, then any failure to tell. 360px wide, a popup's usual width, its height its
 * content's.
 *
 *   ⟩⟨control                       ◌ v0.4.0
 *   YouTube
 *   ┌───────────────────────────────────────┐
 *   │ Grayscale thumbnails             (○●) │
 *   │ Experimental. Every thumbnail grey…   │
 *   └───────────────────────────────────────┘
 *   X
 *   ┌───────────────────────────────────────┐
 *   │ Show today's news                (●○) │
 *   │ The news stories beside the timeline. │
 *   └───────────────────────────────────────┘
 */
export function App() {
	const settings = useSettings();
	return (
		<main className="flex w-90 flex-col gap-4 p-4">
			<Header saving={settings.saving} />
			<YouTube settings={settings.current} onSave={settings.save} />
			<X settings={settings.current} onSave={settings.save} />
			<Toasts />
		</main>
	);
}

/**
 * The logo, and beside it the version installed, so a friend can tell which one they run;
 * before the version, the spinner while a change is being saved.
 */
function Header({ saving }: { saving: boolean }) {
	return (
		<header className="flex items-center justify-between">
			<Logo />
			<div className="flex items-center gap-2">
				<SavingSpinner saving={saving} />
				<span className="font-mono text-meta text-mute">
					v{chrome.runtime.getManifest().version}
				</span>
			</div>
		</header>
	);
}

/** The bar's spinner while a change is being saved; nothing otherwise. */
function SavingSpinner({ saving }: { saving: boolean }) {
	if (!saving) return null;
	return <Spinner label="Saving" />;
}
