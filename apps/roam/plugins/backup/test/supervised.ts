// What the restore's component tests' servers start with (`// roam-test: server plugins/backup/test/supervised.ts`): each
// runs under a supervisor as `pi-roam start` does, or a restore is refused. A server for each case: how a restore stands
// is the server's memory, which nothing takes back.

import type { ComponentServer } from "../../../test/component-server.ts";

export async function server(): Promise<ComponentServer> {
	return { options: { supervised: () => {} } };
}
