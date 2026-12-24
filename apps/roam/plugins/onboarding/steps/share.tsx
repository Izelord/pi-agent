// The tour's Share (`TourShare`): the coding app's who-is-here chip (`SessionHere`) above the session's composer, which
// alone is Share's person-add glyph and opens Share. On the make step a tip flies in below it, the chip ringed (`tip`):
// any session can be shared with anyone, then Next. A press outside leaves the tip open: it waits for Next.
//
// A link opens only where the Pi can be reached: Pi Roam serves on this computer alone (127.0.0.1) unless started behind
// a proxy (`--host`, a Public address host name), and the tour can't tell whether a proxy's host name reaches anyone
// else. So the tip has no sharing of its own: Next alone, and the chip opens nothing more than its own sheet.

import { Button } from "@earendil-works/elanor-react";
import { sessionOf, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Popover, useMessages } from "@earendil-works/pi-roam/v1/web";
import { SessionHere } from "@earendil-works/pi-roam/v1/web/coding";
import { useRef } from "react";
import { messages } from "../messages.ts";
import styles from "./session-steps.module.css";

/** What Share takes: the session and its tip (`undefined`: the chip alone) with what follows it. */
export type TourShareProps = {
	readonly session: WorkspaceId;
	readonly tip: { readonly onDone: () => void } | undefined;
};

/** The tour's Share (see the file's head). */
export function TourShare({ session, tip }: TourShareProps) {
	const { t } = useMessages(messages);
	const anchor = useRef<HTMLDivElement>(null);
	const tipped = tip !== undefined;
	return (
		<>
			<div
				className={styles.share}
				data-tour-share={session}
				data-tour-tipped={tipped ? "" : undefined}
				ref={anchor}
			>
				<SessionHere session={sessionOf(session)} />
			</div>
			{tip === undefined ? null : (
				<Popover.Root popup={{ open: tipped, onOpenChange: stay }}>
					<Popover.Portal>
						<Popover.Positioner align="end" anchor={anchor} side="bottom" sideOffset={12}>
							<Popover.Popup className={styles.tip} data-tour-tip="" finalFocus={false} initialFocus={false}>
								<Popover.Title className={styles.tipTitle}>{t("shareTipTitle")}</Popover.Title>
								<p className={styles.tipText}>{t("shareTipText")}</p>
								<div className={styles.presses}>
									<Button data-tour-tip-next="" hierarchy="primary" onClick={tip.onDone}>
										{t("next")}
									</Button>
								</div>
							</Popover.Popup>
						</Popover.Positioner>
					</Popover.Portal>
				</Popover.Root>
			)}
		</>
	);
}

/** The tip's open state stays as it is: only Next ends it. */
function stay() {}
