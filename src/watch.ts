/**
 * What `pnpm dev` and the extension agree on for hot reload, kept apart from Chrome's APIs so
 * vite.config.ts, which runs in Node, can import it too.
 */

/**
 * The port on 127.0.0.1 where the watcher says each build is done, clear of the ports other
 * local dev servers commonly take.
 */
export const RELOAD_PORT = 1432;

/** The watcher's word for a finished build. */
export const RELOAD_MESSAGE = "reload";
