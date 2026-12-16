# Fork Rules

This repository is a personal fork of earendil-works/pi (`upstream`). It merges from upstream and does not contribute back.

The rules below replace the matching sections of `AGENTS.md`. The owner has confirmed these overrides; do not ask for confirmation under "User Override" for them. Do not edit `AGENTS.md`: it is upstream's file and edits cause merge conflicts.

## Changelog

Replaces "Changelog" in `AGENTS.md`. Do not add or edit entries in `packages/*/CHANGELOG.md`.

## Releasing

Replaces "Releasing" in `AGENTS.md`. Never publish packages to npm, and never follow `.pi/skills/release.md`.

## Issues and PRs

Replaces "Issues and PRs" in `AGENTS.md`. The contributor gate in `CONTRIBUTING.md` and the `pkg:*` labels do not apply. Never open issues or PRs on earendil-works/pi. Issue and PR links point to `Izelord/pi-agent`.

## Merging from upstream

- Fetch with `git fetch upstream` and merge `upstream/main` into `main`. Never rebase `main` onto upstream and never force push.
- Resolve conflicts in fork-only files (such as this one) in favor of the fork; elsewhere, prefer upstream unless the fork changed the code on purpose. Ask when unsure.
- Keep Radius out. The fork removed Radius, upstream's commercial product (commit `1bb9fc30b`, "feat: remove Radius"). After each merge, remove what the merge brought back or added for Radius, in the same way: the Radius model provider and its sign-in, `/login radius`, Radius sharing and uploads, Radius plugins, backup targets, machines and sign-in, and their wiring and tests. Where a conflict is between upstream's Radius code and the fork's removal, keep the removal. Leave generic relay code, docs, CHANGELOGs, and tests that only use "radius" as a made-up name. Before removing a large or unclear piece, describe it and ask.
