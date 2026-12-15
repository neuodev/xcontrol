import { CircleAlert, X } from "lucide-react";
import { useSyncExternalStore } from "react";

import { IconButton } from "@/ui/iconbutton";

/** How long a toast stays before it goes by itself, in milliseconds, unless dismissed first. */
const TOAST_DURATION_MS = 6_000;

/** A failure to tell the user about: what failed, and why, in Chrome's or our own words. */
type Failure = { id: number; title: string; reason: string };

/** The failure shown now, if any: one at a time, the newest in place of the one before. */
let shownFailure: Failure | null = null;

/** The `Toasts` on screen, each told when the failure shown changes. */
const listeners = new Set<() => void>();

/** The id the next failure takes, so a timer only ever clears the failure it was set for. */
let nextFailureId = 1;

/** Shows a failure (or none) and tells every `Toasts` on screen to draw it. */
function showFailure(failure: Failure | null): void {
	shownFailure = failure;
	for (const listener of listeners) listener();
}

/**
 * Tells the user something they did failed, in a toast that goes by itself after a few seconds
 * (`TOAST_DURATION_MS`), from anywhere: a hook, an event handler. A newer failure replaces it.
 *
 *   toastFailure("Couldn't save the setting", "QUOTA_BYTES quota exceeded")
 */
export function toastFailure(title: string, reason: string): void {
	const failure = { id: nextFailureId, title, reason };
	nextFailureId += 1;
	showFailure(failure);
	setTimeout(() => {
		if (shownFailure?.id === failure.id) showFailure(null);
	}, TOAST_DURATION_MS);
}

/** Lets `Toasts` follow the failure shown (React's `useSyncExternalStore`). */
function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

/**
 * Where a page shows its toasts, at its end: the failure shown now, or nothing.
 *
 *   (!)  Couldn't save the setting              (×)
 *        QUOTA_BYTES quota exceeded
 */
export function Toasts() {
	const failure = useSyncExternalStore(subscribe, () => shownFailure);
	if (failure === null) return null;
	return <Toast failure={failure} />;
}

/**
 * DESIGN.md's toast (§7): a raised card on its 0.5px popover edge and a menu's lift, 12px
 * round; the danger mark, the title 13/500 and the reason quieter under it, and × to dismiss.
 */
function Toast({ failure }: { failure: Failure }) {
	return (
		<div
			role="alert"
			className="flex items-start gap-3 rounded-md border-half border-popover-edge bg-raised py-2 ps-4 pe-2 shadow-menu"
		>
			<span className="flex h-7 shrink-0 items-center">
				<CircleAlert aria-hidden="true" className="size-4 text-danger" />
			</span>
			<div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1">
				<p className="text-label-sm text-ink">{failure.title}</p>
				<p className="text-ui text-mute">{failure.reason}</p>
			</div>
			<IconButton
				label="Dismiss"
				icon={<X aria-hidden="true" />}
				onClick={() => showFailure(null)}
			/>
		</div>
	);
}
