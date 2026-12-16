import { redirectReelsAndVideos } from "@/facebook/redirect";
import { reloadOnRebuild } from "@/reload";
import { RELOAD_PORT } from "@/watch";
import { redirectShorts } from "@/youtube/redirect";

/**
 * The service worker: Chrome starts it when the extension loads or wakes it for an event, and
 * stops it when idle, so what it must remember goes to storage, never a variable. Its listeners
 * are added at once, as it starts, so Chrome knows to wake it for their events.
 */

// A tab landing on YouTube Shorts goes to YouTube's home page instead.
redirectShorts();
// A tab landing on Facebook's Reels or Video feed goes to Facebook's home page instead.
redirectReelsAndVideos();

// A build of `pnpm dev` reloads itself each time the watcher rebuilds it (reload.ts); the
// copy `pnpm build` makes never listens.
if (import.meta.env.WATCHED) reloadOnRebuild(RELOAD_PORT);
