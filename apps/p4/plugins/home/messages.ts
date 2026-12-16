// The home plugin's texts people see: the app's title, the welcome, the groups' labels and the Machines card.

import { homePlugin } from "./plugin.ts";

/** The home plugin's texts, by key. */
export const messages = homePlugin.messages({
	en: {
		plugin: "Home",
		app: "Home",
		welcome: (name: string) => `Welcome, ${name}`,
		setUp: "Set up this Pi",
		apps: "Apps",
		machinesTitle: "Machines",
		machinesWhy: "Where your agents work: this computer and others you reach over SSH. Add more later from Settings.",
		machineReady: "Ready",
		machineUnavailable: "Unavailable",
		addMachine: "Add a machine",
	},
});
