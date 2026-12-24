// What the model providers' component tests' servers reach instead of the internet
// (`// roam-test: server plugins/providers/test/catalog-service.ts`): one stand-in for pi.dev's live catalogs
// (`catalog-stand-in.ts`), started with the first server of the process. As a case starts, no provider
// has a live catalog there; a case changes what it answers through `provider-case.node.ts`.

import type { ComponentServer } from "../../../test/component-server.ts";
import { type CatalogStandIn, catalogStandIn } from "./catalog-stand-in.ts";

let up: { readonly started: Promise<CatalogStandIn>; servers: number } | undefined;

/** The process's stand-in, while a server of it is up. */
export function catalogs(): Promise<CatalogStandIn> {
	if (up === undefined) throw new Error("catalogs: no server of this file starts with catalog-service.ts");
	return up.started;
}

/** What a case finds there: no live catalog of pi.dev's. */
function asAtFirst(stand: CatalogStandIn): void {
	stand.requests.length = 0;
	stand.answer = () => ({ status: 404 });
}

/** A chat model named `id`, as pi.dev lists one. */
export const chatModel = (id: string) => ({
	id,
	name: id,
	reasoning: false,
	input: ["text"],
	cost: { input: 1, output: 2, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 100_000,
	maxTokens: 8_000,
});

export async function server(): Promise<ComponentServer> {
	up ??= { started: catalogStandIn(), servers: 0 };
	const mine = up;
	mine.servers += 1;
	const stand = await mine.started;
	asAtFirst(stand);
	return {
		options: { modelCatalogOrigin: stand.origin },
		reset: () => asAtFirst(stand),
		close: async () => {
			mine.servers -= 1;
			if (mine.servers > 0) return;
			up = undefined;
			await stand.close();
		},
	};
}
