import { hideUnreadCountInTitle } from "@/facebook/title";

/**
 * The script Chrome runs in every facebook.com page as it starts loading (manifest.json,
 * content_scripts), beside the stylesheets that hide Reels, the Video feed, stories, ads and
 * the count of unread notifications. Bundled into one file of its own (vite.config.ts,
 * `contentScripts`), as Chrome can't load a module here.
 */

// The tab's title carries the count of unread notifications, which no stylesheet can reach.
hideUnreadCountInTitle();
