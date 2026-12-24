// `pi-roam login` (`src/login-command.ts`) over a stand-in Pi: it prints a fresh owner link and how to get the next one,
// the link at a proxy's host name too when one is given, and fails when the sign-in plugin makes none.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loginCommand } from "../src/login-command.ts";

const LINK = "http://127.0.0.1:8799/_pi-roam/sign-in/owner/#token";

/** What `login` says to a Pi whose `owner-link` command answers `link`. */
async function said(link: unknown, publicHost?: string): Promise<readonly string[]> {
	const lines: string[] = [];
	await loginCommand({
		which: " --pi dev",
		publicHost,
		run: async (name) => {
			assert.equal(name, "owner-link");
			return link;
		},
		say: (line) => lines.push(line),
	});
	return lines;
}

describe("pi-roam login", () => {
	it("prints a fresh link and how to get the next one", async () => {
		const [open, next] = await said(LINK);
		assert.equal(open, `Open ${LINK}`);
		assert.match(next!, /`pi-roam login --pi dev` makes a new one/);
	});

	it("prints the link through a proxy's host name too", async () => {
		assert.equal(
			(await said(LINK, "pi.example"))[1],
			"or through the proxy: https://pi.example/_pi-roam/sign-in/owner/#token",
		);
	});

	it("fails when the sign-in plugin is off", async () => {
		await assert.rejects(said(undefined), /its sign-in plugin is off/);
	});
});
