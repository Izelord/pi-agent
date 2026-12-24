// Home's floor before and after a model provider lands in its slot (`floorOf`, `floorLayout`): a plugin's
// sign-in brings into Global its models provider (the slot's), a machine of the plugin's and its tools' MCP server, yet
// the floor keeps the very things it had before, in the same cells, the slot where it was; an MCP server added by hand
// stays on it.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
// Runs in a page: what it calls comes from a component's module.
import "@earendil-works/pi-roam/v1/testing/component";
import type { KindName, ThingId } from "@earendil-works/pi-roam/v1";

import { McpServerKind } from "@earendil-works/pi-roam/v1/mcp";
import { SettingsIcon } from "@earendil-works/pi-roam/v1/web";
import { floorLayout } from "../floor.tsx";
import { floorOf, type GlobalThing } from "../global-things.ts";

/** One of Global's things, in effect. */
function thing(id: string, kind: string, name: string, defaults = false): GlobalThing {
	return {
		thing: id as ThingId,
		kind: kind as KindName,
		name,
		Icon: SettingsIcon,
		effect: { kind: "on" },
		badge: "none",
		defaults,
	};
}

/** The kind of the plugin's models provider. */
const ACME_MODELS = "acme.gateway.models" as KindName;
const HAND_MCP = thing("t-hand-mcp", McpServerKind.name, "My tools");
/** Global's things before the sign-in, in Home's order: a dozen, Session defaults at the second row's end. */
const BEFORE: readonly GlobalThing[] = [
	thing("t-backup", "pi.backup.backup", "Backup"),
	thing("t-tools", "pi.tools.coding-tools", "Coding tools"),
	HAND_MCP,
	thing("t-skills", "pi.prompt.skills", "Skills"),
	thing("t-a", "pi.notes.notebook", "Notes"),
	thing("t-b", "pi.html-pages.pages", "Pages"),
	thing("t-c", "pi.terminals.terminals", "Terminals"),
	thing("t-d", "pi.ports.forwards", "Ports"),
	thing("t-e", "pi.subagents.subagents", "Subagents"),
	thing("t-f", "pi.translations-de.de", "Deutsch"),
	thing("t-defaults", "pi.sessions.defaults", "Session defaults", true),
	thing("t-g", "pi.prompt.prompts", "Prompts"),
];
/** What the plugin's sign-in brings into Global besides its provider (which is among the providers, not the things). */
const MACHINE = thing("t-machine", "acme.gateway.machine", "cristinas-mac.local");
const ACME_MCP = thing("t-acme-mcp", McpServerKind.name, "Acme");
const AFTER: readonly GlobalThing[] = [...BEFORE.slice(0, 4), MACHINE, ACME_MCP, ...BEFORE.slice(4)];

describe("the floor before and after a provider lands", () => {
	it("keeps the same things in the same cells, what the sign-in brought left out", () => {
		const before = floorOf(BEFORE, [], new Set());
		const after = floorOf(AFTER, [ACME_MODELS], new Set([ACME_MCP.thing]));
		assert.deepEqual(after, before);
		assert.ok(before.includes(HAND_MCP));
		const cells = (things: readonly GlobalThing[]) =>
			floorLayout(things).cells.map((cell) => (cell.kind === "slot" ? "slot" : cell.thing.thing));
		assert.deepEqual(cells(after), cells(before));
		assert.equal(cells(before).length, BEFORE.length + 1);
	});

	it("leaves another plugin's things on the floor once a provider of its own lands", () => {
		const after = floorOf([...BEFORE, MACHINE], ["pi.providers.openrouter" as KindName], new Set());
		assert.ok(after.includes(MACHINE));
	});
});
