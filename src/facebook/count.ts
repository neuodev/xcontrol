/**
 * The count of unread notifications Facebook puts before its tab's title: a number in brackets,
 * maybe with a plus, in any script's digits, and the spaces after it ("(66) ", "(20+) ").
 */
const UNREAD_COUNT_PREFIX = /^\(\p{Nd}+\+?\)\s*/u;

/**
 * A tab's title without the count of unread notifications before it; a title without one is
 * returned as it is.
 *
 *   "(66) Facebook"              → "Facebook"
 *   "(20+) Messenger | Facebook" → "Messenger | Facebook"
 *   "Facebook"                   → "Facebook"
 *   "Groups (2) | Facebook"      → "Groups (2) | Facebook"
 */
export function withoutUnreadCount(title: string): string {
	return title.replace(UNREAD_COUNT_PREFIX, "");
}
