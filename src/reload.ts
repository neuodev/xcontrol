import { safe } from "xerror-js";

import { BUILD_STAMP_FILE } from "@/watch";

/**
 * How often the service worker reads the build's stamp, in milliseconds: a change shows within
 * a second of its build, and reading a small file of its own costs nothing.
 */
const CHECK_EVERY_MS = 1_000;

/**
 * Reloads the extension whenever `pnpm dev` has rebuilt it, so a change shows in Chrome without
 * pressing reload on its card. Each build writes a new stamp into `dist` once all its files
 * are there (vite.config.ts, `stamped`); the service worker reads it from the extension's own
 * files every second and reloads the whole extension, popup included, when it changes.
 *
 * It never reaches the network: the stamp is a file of the extension itself, always present,
 * so reading it never fails and Chrome never logs an error, whether the watcher runs or not.
 * Only a build of `pnpm dev` calls this (background.ts).
 */
export async function reloadOnRebuild(): Promise<void> {
	const loadedStamp = await readBuildStamp();
	setInterval(() => void reloadIfRebuilt(loadedStamp), CHECK_EVERY_MS);
}

/**
 * Reloads the extension if the build's stamp is no longer the one it loaded with; a stamp that
 * can't be read is no change.
 */
async function reloadIfRebuilt(loadedStamp: string | null): Promise<void> {
	// Calling an extension API keeps the service worker awake (Chrome 110+), so it never sleeps
	// through a rebuild; this one only reads the platform, and does nothing else.
	await chrome.runtime.getPlatformInfo();
	const stamp = await readBuildStamp();
	if (stamp === null || stamp === loadedStamp) return;
	chrome.runtime.reload();
}

/** The stamp of the build in `dist`, read fresh from the extension's own files, or `null`. */
async function readBuildStamp(): Promise<string | null> {
	const url = chrome.runtime.getURL(BUILD_STAMP_FILE);
	const response = await safe(fetch(url, { cache: "no-store" }));
	if (response.isErr() || !response.unwrap().ok) return null;
	const stamp = await safe(response.unwrap().text());
	if (stamp.isErr()) return null;
	return stamp.unwrap();
}
