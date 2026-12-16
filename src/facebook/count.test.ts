import { describe, expect, it } from "vitest";

import { withoutUnreadCount } from "@/facebook/count";

describe("withoutUnreadCount", () => {
	it("removes the count before the title", () => {
		expect(withoutUnreadCount("(66) Facebook")).toBe("Facebook");
		expect(withoutUnreadCount("(1) Messenger | Facebook")).toBe("Messenger | Facebook");
	});

	it("removes a count with a plus, and in other digits", () => {
		expect(withoutUnreadCount("(20+) Facebook")).toBe("Facebook");
		expect(withoutUnreadCount("(٦٦) فيسبوك")).toBe("فيسبوك");
	});

	it("keeps a title without a count as it is", () => {
		expect(withoutUnreadCount("Facebook")).toBe("Facebook");
		expect(withoutUnreadCount("Groups (2) | Facebook")).toBe("Groups (2) | Facebook");
		expect(withoutUnreadCount("(Draft) Facebook")).toBe("(Draft) Facebook");
	});
});
