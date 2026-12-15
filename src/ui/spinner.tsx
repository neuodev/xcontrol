import { LoaderCircle } from "lucide-react";

/**
 * Work under way behind a screen, in its bar (AGENTS.md, React): a screen shown from what it
 * last loaded while it loads anew. A small turning ring in the bar's quiet grey, what it waits
 * on read to screen readers (`label`); still with reduced motion. The screen's content never
 * spins: it shows what it has, or its skeleton the first time.
 */
export function Spinner({ label }: { label: string }) {
	return (
		<span role="status" className="inline-flex size-4 shrink-0 items-center justify-center">
			<LoaderCircle
				aria-hidden="true"
				className="size-3.5 animate-spin text-fg-tertiary motion-reduce:animate-none"
			/>
			<span className="sr-only">{label}</span>
		</span>
	);
}
