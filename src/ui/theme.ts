/** The computer's dark mode, as the browser reports it. */
const DARK_SCHEME = "(prefers-color-scheme: dark)";

/**
 * Follows the computer's light or dark mode: sets `data-theme` on <html>, which switches the
 * design tokens (styles.css), now and each time the mode changes.
 *
 *   macOS in Dark mode → <html data-theme="dark">
 */
export function followSystemTheme(): void {
	const dark = window.matchMedia(DARK_SCHEME);
	const applyTheme = () => {
		document.documentElement.dataset.theme = dark.matches ? "dark" : "light";
	};
	applyTheme();
	dark.addEventListener("change", applyTheme);
}
