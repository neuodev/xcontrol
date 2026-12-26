import type { ReactNode } from "react";

/**
 * What Xcontrol changes on one site, under the site's name: a settings card (DESIGN.md §7)
 * holding the rows given, one per setting, a hairline between them.
 *
 *   YouTube
 *   ┌───────────────────────────────────────┐
 *   │ Grayscale thumbnails             (●○) │
 *   ├───────────────────────────────────────┤
 *   │ Play previews on hover           (●○) │
 *   └───────────────────────────────────────┘
 */
export function Site({ name, children }: { name: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-2">
			<h2 className="text-eyebrow text-mute">{name}</h2>
			<div className="divide-y divide-divider rounded-md bg-raised shadow-ring">{children}</div>
		</section>
	);
}
