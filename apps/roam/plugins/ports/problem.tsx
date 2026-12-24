// A machine's forwarding failure: its carrier's words, with the details behind a disclosure.

import { CodeSnippet, Collapsible, CopyButton, Notice, Stack } from "@earendil-works/elanor-react";
import type { Problem } from "@earendil-works/pi-roam/v1";
import { useMessages, useMessageText } from "@earendil-works/pi-roam/v1/web";
import { messages } from "./messages.ts";

/** Why a machine's ports can't be forwarded now. */
export function ForwardProblem({ problem }: { readonly problem: Problem }) {
	const { t } = useMessages(messages);
	const text = useMessageText();
	const { message, details } = problem;
	return (
		<Notice.Root data-ports-unavailable={message.key} defaultOpen live={false} semantic="negative">
			<Notice.Icon />
			<Notice.Title>{text(message)}</Notice.Title>
			{details === "" ? null : (
				<Notice.Detail>
					<Collapsible.Root>
						<Collapsible.Trigger data-ports-details-toggle="">{t("details")}</Collapsible.Trigger>
						<Collapsible.Panel>
							<Stack align="start" gap="xxSmall">
								<CodeSnippet data-ports-details="">{details}</CodeSnippet>
								<CopyButton
									aria-label={t("copyDetails")}
									copiedLabel={t("copied")}
									errorLabel={t("copyFailed")}
									value={details}
								/>
							</Stack>
						</Collapsible.Panel>
					</Collapsible.Root>
				</Notice.Detail>
			)}
		</Notice.Root>
	);
}
