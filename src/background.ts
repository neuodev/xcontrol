import { reloadOnRebuild } from "@/reload";
import { RELOAD_PORT } from "@/watch";

/**
 * The service worker: Chrome starts it when the extension loads or wakes it for an event, and
 * stops it when idle, so what it must remember goes to storage, never a variable.
 */

// A build of `pnpm dev` reloads itself each time the watcher rebuilds it (reload.ts); the
// copy `pnpm build` makes never listens.
if (import.meta.env.WATCHED) reloadOnRebuild(RELOAD_PORT);
