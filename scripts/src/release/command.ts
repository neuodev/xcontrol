/**
 * Runs the commands a release is made of (git, gh, pnpm, zip), each from a folder of the
 * repository, the root unless given, and stops the release at the first that must succeed and
 * fails, saying which.
 *
 *   runCommand(["pnpm", "lint"])                → biome's output shown, stops if it fails
 *   readCommand(["git", "rev-parse", "HEAD"])   → "5afd44b…", stops if it fails
 *   checkCommand(["gh", "auth", "status"])      → whether gh is signed in, its output hidden
 */

import { spawnSync } from "node:child_process";

import { ROOT } from "@/root";

/** A command and its arguments: ["pnpm", "lint"]. */
export type Command = [command: string, ...args: string[]];

/** Runs a command, its output shown; stops the release when it fails. */
export function runCommand(command: Command, cwd = ROOT): void {
	const [program, ...args] = command;
	const result = spawnSync(program, args, { cwd, stdio: "inherit" });
	if (result.status !== 0) stopRelease(describeFailure(command, result.status));
}

/**
 * Runs a command and gives what it printed, trimmed, its errors still shown; stops the release
 * when it fails.
 */
export function readCommand(command: Command, cwd = ROOT): string {
	const [program, ...args] = command;
	const result = spawnSync(program, args, {
		cwd,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"],
	});
	if (result.status !== 0) stopRelease(describeFailure(command, result.status));
	return result.stdout.trim();
}

/**
 * Runs a command with its output hidden, and says whether it succeeded, for a question its exit
 * code answers: `gh release view v0.6.1` → whether that release exists.
 */
export function checkCommand(command: Command, cwd = ROOT): boolean {
	const [program, ...args] = command;
	const result = spawnSync(program, args, { cwd, stdio: "ignore" });
	return result.status === 0;
}

/** Prints why the release stopped and exits with a failure. */
export function stopRelease(reason: string): never {
	console.error(`\nrelease stopped: ${reason}`);
	process.exit(1);
}

/** Prints a step's title, so the release's output reads as its steps: "==> Checks". */
export function printStep(title: string): void {
	console.log(`\n==> ${title}`);
}

/**
 * Says which command failed and how: "`pnpm lint` exited with 1". A command killed by a signal,
 * or one that could not start (not installed), has no exit code.
 */
function describeFailure(command: Command, status: number | null): string {
	if (status === null) return `\`${command.join(" ")}\` did not run to its end`;
	return `\`${command.join(" ")}\` exited with ${status}`;
}
