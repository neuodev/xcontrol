import { Logo } from "@/ui/logo";
import { Notice } from "@/ui/notice";

/**
 * The popup, opened from the toolbar: the logo and the version over what Xcontrol controls,
 * nothing yet. 360px wide, a popup's usual width, its height its content's.
 *
 *   ⟩⟨control                       v0.1.0
 *   (ⓘ) Nothing to control yet
 *       The sites you limit will show here.
 */
export function App() {
	return (
		<main className="flex w-90 flex-col gap-4 p-4">
			<Header />
			<Notice tone="info" title="Nothing to control yet">
				The sites you limit will show here.
			</Notice>
		</main>
	);
}

/** The logo, and beside it the version installed, so a friend can tell which one they run. */
function Header() {
	return (
		<header className="flex items-center justify-between">
			<Logo />
			<span className="font-mono text-meta text-mute">v{chrome.runtime.getManifest().version}</span>
		</header>
	);
}
