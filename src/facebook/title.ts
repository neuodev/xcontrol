import { withoutUnreadCount } from "@/facebook/count";

/**
 * Keeps the count of unread notifications out of the tab's title ("(66) Facebook" shows as
 * "Facebook"), now and each time Facebook writes it again, as it does whenever the count
 * changes and on every move to another page.
 *
 * The <title> may not exist yet as the page starts, and Facebook may replace it, so the whole
 * page is watched, its text included; each change only reads the title, which is cheap. Writing
 * the title back is a change too, which finds no count and stops there.
 */
export function hideUnreadCountInTitle(): void {
	const observer = new MutationObserver(removeUnreadCount);
	observer.observe(document.documentElement, {
		childList: true,
		subtree: true,
		characterData: true,
	});
}

/** Writes the title back without its count, if it has one. */
function removeUnreadCount(): void {
	const title = withoutUnreadCount(document.title);
	if (title !== document.title) document.title = title;
}
