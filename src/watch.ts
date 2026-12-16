/**
 * What the build and the extension agree on for hot reload, kept apart from Chrome's APIs so
 * vite.config.ts, which runs in Node, can import it too.
 */

/**
 * The file each build writes into `dist` last, holding a stamp of that build (the time it was
 * written, `1765925400000`): a new stamp means new files, for a watched extension to reload.
 */
export const BUILD_STAMP_FILE = "build.txt";
