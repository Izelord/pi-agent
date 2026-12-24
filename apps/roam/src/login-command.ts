// `pi-roam login [--link]`: how a person gets into a Pi from its machine's terminal, run as often as they like: a fresh
// owner link, which works on this machine (or through the proxy a `--public-host` names), once, for 10 minutes.
//
// It only talks to the running server, by the sign-in plugin's command (`owner-link`), so it works wherever the data
// directory's socket is reached: another terminal, over SSH, `docker exec`.

import type { JsonValue } from "@earendil-works/pi-roam/v1";

/** How the command reaches the running Pi and the person. */
export type LoginPi = {
	/** The flags naming this Pi, as typed after a command this one prints (` --pi dev`; empty for the default Pi). */
	readonly which: string;
	/** The host name a proxy forwards to this Pi (`--public-host`), when the command was given one. */
	readonly publicHost: string | undefined;
	/** Runs the server's command `name`: its answer, `undefined` when no plugin offers it; throws when it failed. */
	run(name: string, args?: JsonValue): Promise<unknown>;
	/** Prints a line. */
	say(line: string): void;
};

/** Gets the person into the Pi: prints a fresh owner link (see the file's head). */
export async function loginCommand(pi: LoginPi): Promise<void> {
	const link = await pi.run("owner-link");
	if (typeof link !== "string") throw new Error("pi-roam: this Pi makes no sign-in links: its sign-in plugin is off");
	pi.say(`Open ${link}`);
	if (pi.publicHost !== undefined) pi.say(throughProxy(link, pi.publicHost));
	pi.say(`It works once, for 10 minutes. \`pi-roam login${pi.which}\` makes a new one.`);
}

/** The line with owner link `link` at the host name a proxy forwards: its one-time token signs in at either, once. */
export function throughProxy(link: string, publicHost: string): string {
	const { pathname, hash } = new URL(link);
	return `or through the proxy: https://${publicHost}${pathname}${hash}`;
}
