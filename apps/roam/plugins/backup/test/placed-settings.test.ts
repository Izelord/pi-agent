// A choice's settings as its open placed them (`store.ts`): stored only when the next open would take them (else
// refused, the target in force kept). A stand-in target type opens a folder and places a tag of its own in the
// settings; a tag longer than its schema allows is one it could not reopen with.

import assert from "node:assert/strict";
import { it } from "node:test";
import {
	BACKGROUND_CONTEXT as context,
	contribute,
	defineFacet,
	obj,
	opt,
	type Static,
	str,
} from "@earendil-works/pi-roam/v1";
import { messages } from "../messages.ts";
import { BackupTargets, type BackupTargetType, openChoice } from "../targets.ts";
import { type BackupWorld, folderChoice, opened, setTarget, targetOf, withBackup } from "./backup-world.ts";

/** The stand-in's settings: the tag it places, at most 20 characters. */
const Tagged = obj({ tag: opt(str({ max: 20 })) });

/**
 * A target type `tagged` that opens the world's folder and answers `tag` as its settings' tag when the choice names
 * none. The world is set once the test runs.
 */
function tagged(tag: string, world: () => BackupWorld): BackupTargetType {
	return {
		type: "tagged",
		label: messages.message("folder"),
		settings: Tagged,
		open: async (settings) => {
			const folder = folderChoice(world());
			const open = await opened(world(), folder.type, folder.settings);
			return open.kind === "open"
				? { ...open, settings: { tag: (settings as Static<typeof Tagged>).tag ?? tag } }
				: open;
		},
		samePlace: (a, b) => (a as Static<typeof Tagged>).tag === (b as Static<typeof Tagged>).tag,
	};
}

/** Runs `test` with the stand-in type placing `tag` contributed beside the backup plugin's own. */
async function withTagged(tag: string, test: (world: BackupWorld) => Promise<void>): Promise<void> {
	let current: BackupWorld | undefined;
	const type = tagged(tag, () => current!);
	const facet = {
		name: "pi.a-test",
		facet: defineFacet((host) => contribute(host, "tagged", (self) => self.contribute(BackupTargets, type))),
	};
	await withBackup(
		async (world) => {
			current = world;
			await test(world);
		},
		[facet],
	);
}

it("stores a choice only as the next open takes it: settings it couldn't reopen with are refused, the target kept", async () => {
	await withTagged("t".repeat(21), async (world) => {
		await setTarget(world, folderChoice(world));
		const inForce = await targetOf(world);
		assert.ok(inForce !== null);
		await assert.rejects(
			setTarget(world, { type: "tagged", settings: {} }),
			/can't open with/,
			"settings it can't reopen with refused",
		);
		assert.deepEqual(await targetOf(world), inForce, "nothing stored over the target in force");
	});
	// One it can reopen with is stored and reopens.
	await withTagged("fits", async (world) => {
		await setTarget(world, { type: "tagged", settings: {} });
		const saved = await targetOf(world);
		assert.ok(saved !== null);
		assert.deepEqual(saved.settings, { tag: "fits" }, "stored as the open placed it");
		const types = (await world.t.host.registry(BackupTargets, context)).value;
		const reopened = await openChoice(types, saved, context);
		assert.equal(reopened.kind, "open", "the stored choice reopens");
		if (reopened.kind === "open") await reopened.target.close(context);
	});
});
