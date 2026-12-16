import { safe } from "xerror-js";

/** The frame id of a tab's page itself, as opposed to a frame embedded in it. */
const MAIN_FRAME_ID = 0;

/** A navigation as Chrome hands it to webNavigation's listeners: the tab, its frame, the URL. */
type Navigation = { tabId: number; frameId: number; url: string };

/** A set of pages a tab is sent away from, to its site's home page. */
type BlockedPages = {
	/** What the pages are, for the warning logged when a tab can't leave: "YouTube Shorts". */
	name: string;
	/**
	 * The navigations Chrome wakes the service worker for. Chrome's filters are looser than a
	 * rule written in code, so `isBlocked` still decides each one.
	 */
	navigations: chrome.webNavigation.WebNavigationEventFilter;
	/** Whether a URL is one of the pages, to leave. */
	isBlocked: (url: URL) => boolean;
};

/**
 * Sends every tab that lands on one of the pages to its site's home page instead, however it
 * got there:
 * - loading the page (a link from elsewhere, a typed or pasted URL, a bookmark): caught before
 *   the request goes out, so the page never loads;
 * - moving within the site, which swaps the page in place without loading a new one (a link on
 *   the site itself): caught as the address changes, as the page starts to show.
 *
 * Registered once, as the service worker starts (background.ts), so Chrome wakes it for these.
 */
export function redirectHome(pages: BlockedPages): void {
	const leave = (navigation: Navigation) => leaveBlockedPage({ navigation, pages });
	chrome.webNavigation.onBeforeNavigate.addListener(leave, pages.navigations);
	chrome.webNavigation.onHistoryStateUpdated.addListener(leave, pages.navigations);
}

/**
 * Takes a tab off a blocked page to the home page of the same host; a frame embedded in a
 * page, or a page the rule does not block after all, is left alone. A tab closed in the
 * meantime only logs a warning.
 *
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ → https://www.youtube.com/
 *   https://www.facebook.com/reel/1146615314655077 → https://www.facebook.com/
 */
async function leaveBlockedPage(input: { navigation: Navigation; pages: BlockedPages }) {
	if (input.navigation.frameId !== MAIN_FRAME_ID) return;
	const url = URL.parse(input.navigation.url);
	if (url === null || !input.pages.isBlocked(url)) return;
	const updated = await safe(chrome.tabs.update(input.navigation.tabId, { url: `${url.origin}/` }));
	if (updated.isErr()) console.warn(`Could not leave ${input.pages.name}:`, updated.err().message);
}
