// What the restore's component tests do in the test process: the backups folders of This device hold, and a
// restore of this Pi that got stuck.

import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import {
	FileSyncStateStore,
	FileSystemSyncRemote,
	NodeExecutionEnv,
	Things,
	uploadSession,
} from "@earendil-works/pi-roam/v1/server";
import { caseServer } from "@earendil-works/pi-roam/v1/testing";
import { storeWithWriter } from "../../../test/store-with-writer.ts";
import { BackupKind, type PiBackup } from "../contract.ts";
import { messages } from "../messages.ts";

/** Backs a Pi's server store up as `device` into `folder`, as the Pi `device` leaves it there: three commits. */
async function backedUpInto(folder: string, device: string): Promise<void> {
	const opened = await storeWithWriter();
	const state = await mkdtemp(join(tmpdir(), "pi-roam-restore-case-"));
	try {
		for (const n of [1, 2, 3]) await opened.add(n);
		const files = new NodeExecutionEnv({ cwd: folder });
		await uploadSession({
			sessionId: `server-${device}`,
			device,
			source: opened.store,
			store: new FileSystemSyncRemote(files, folder),
			state: new FileSyncStateStore(files, state),
			context,
		});
	} finally {
		await opened.close();
		await rm(state, { recursive: true, force: true });
	}
}

/** Writes store `store` into `folder` as its listing alone shows it: a history ending at `head`, by `device` at `at`. */
async function listed(folder: string, store: string, device: string, at: number | null, name: string | null) {
	const dir = join(folder, store);
	await mkdir(dir, { recursive: true });
	await writeFile(join(dir, "head.json"), JSON.stringify({ head: 1, device, ...(at === null ? {} : { at }) }));
	if (name !== null) await writeFile(join(dir, "meta.json"), JSON.stringify({ name }));
}

/** Makes a folder in This device's home holding `backups`, as a listing of it says of each: its path. */
export async function folderOf(backups: readonly PiBackup[]): Promise<string> {
	const folder = join(await realpath(caseServer().home), "backups");
	await mkdir(folder);
	for (const { device, name, backedUpAt, sessions } of backups) {
		await listed(folder, `server-${device}`, device, backedUpAt, name);
		for (let at = 0; at < sessions; at++) await listed(folder, `${device}-s${at}`, device, backedUpAt, null);
	}
	return folder;
}

/** Lets the look at `folderHoldsBack`'s last session go on. */
let letGo: (() => void) | undefined;

/**
 * Makes a folder in This device's home holding the backup of the Pi `device`, its server store whole, with `total`
 * sessions, the last of which isn't answered until `letThrough`: a restore of it stops there.
 */
export async function folderHoldsBack(device: string, total: number): Promise<string> {
	const folder = await folderHolds("backups", device);
	for (let at = 0; at < total; at++) await listed(folder, `${device}-s${at}`, device, null, null);
	const { list } = FileSystemSyncRemote.prototype;
	const held = new Promise<void>((resolve) => {
		letGo = resolve;
	});
	FileSystemSyncRemote.prototype.list = async function (session, ctx) {
		if (session === `${device}-s${total - 1}`) {
			await held;
			FileSystemSyncRemote.prototype.list = list;
		}
		return list.call(this, session, ctx);
	};
	return folder;
}

/** Ends the wait of a restore of `folderHoldsBack`'s folder. */
export async function letThrough(): Promise<void> {
	letGo?.();
}

/** Makes folder `name` in This device's home, holding the backup of the Pi `device`: its path. */
export async function folderHolds(name: string, device: string): Promise<string> {
	const folder = join(await realpath(caseServer().home), name);
	await mkdir(folder);
	await backedUpInto(folder, device);
	return folder;
}

/** A restore of this Pi whose mark couldn't be removed, with `details`: the Pi is held until its restart. */
export async function restoreStuck(details: string): Promise<void> {
	const things = await caseServer().host.get(Things, {}, context);
	const { restore } = await things.beginRestore({ kind: BackupKind.name }, context);
	await things.markRestoreStuck({ restore, problem: { message: messages.message("restoreStuck"), details } }, context);
}
