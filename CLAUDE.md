# Fork Rules

This repository is a personal fork of earendil-works/pi (`upstream`). It merges from upstream and does not contribute back.

The rules below replace the matching sections of `AGENTS.md`. The owner has confirmed these overrides; do not ask for confirmation under "User Override" for them. Do not edit `AGENTS.md`: it is upstream's file and edits cause merge conflicts.

## Changelog

Replaces "Changelog" in `AGENTS.md`. Do not add or edit entries in `packages/*/CHANGELOG.md`.

## Releasing

Replaces "Releasing" in `AGENTS.md`. Never publish packages to npm, and never follow `.pi/skills/release.md`.

## Issues and PRs

Replaces "Issues and PRs" in `AGENTS.md`. The contributor gate in `CONTRIBUTING.md` and the `pkg:*` labels do not apply. Never open issues or PRs on earendil-works/pi. Issue and PR links point to `Izelord/pi-agent`.

## Installing the fork on this machine

The `pi` command here (`~/.local/bin/pi` → `~/.pi/agent/bin/pi`) is upstream's managed install. Its launcher runs the release named in `~/.pi/agent/install/current-version`, from `~/.pi/agent/install/releases/<name>/`. The fork is installed into it as its own release:

- Upgrade to this checkout: run `scripts/fork-install-local.sh` from the repository, normally on a clean `main` after merging and testing. It runs `npm run build:offline` (skip that with `--no-build` if the build is fresh). It then packs pi-coding-agent and the workspace packages it depends on, installs them from those tarballs into `releases/fork-<version>-<commit>`, checks `pi --version`, and makes that release current. It needs Node 22.19 or newer on PATH (nvm's default is fine), and npm fetches the third-party dependencies.
- Check: `pi --version` and `cat ~/.pi/agent/install/current-version`.
- Roll back: write an older release's folder name (`ls ~/.pi/agent/install/releases`) into `~/.pi/agent/install/current-version`. Old releases are kept until you delete them.
- Do not run `pi update` for pi itself: it installs upstream's npm release, makes it current, and Radius comes back. (`pi update` leaves the `fork-*` releases in place, so rolling back still works.) Upstream's update notice is expected when upstream has a newer version; `PI_SKIP_VERSION_CHECK=1` silences it.
- Settings, sign-ins, sessions and models in `~/.pi/agent` are shared by every release, so switching releases keeps them.

## Merging from upstream

- Fetch with `git fetch upstream` and merge `upstream/main` into `main`. Never rebase `main` onto upstream and never force push.
- Resolve conflicts in fork-only files (such as this one) in favor of the fork; elsewhere, prefer upstream unless the fork changed the code on purpose. Ask when unsure.
- Keep Radius out. The fork removed Radius, upstream's commercial product (commit `1bb9fc30b`, "feat: remove Radius"). After each merge, remove what the merge brought back or added for Radius, in the same way: the Radius model provider and its sign-in, `/login radius`, Radius sharing and uploads, Radius plugins, backup targets, machines and sign-in, and their wiring and tests. Where a conflict is between upstream's Radius code and the fork's removal, keep the removal. Leave generic relay code, docs, CHANGELOGs, and tests that only use "radius" as a made-up name. Before removing a large or unclear piece, describe it and ask.
