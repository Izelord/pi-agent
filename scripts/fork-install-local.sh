#!/bin/sh
# Installs this checkout's pi (the fork) into the local managed Pi install (~/.pi/agent/install), the one the
# `pi` command on this machine runs. Fork-only: upstream's installer and `pi update` install upstream's npm releases.
#
# It builds the packages, packs pi-coding-agent and the workspace packages it depends on, installs them as a new
# release named `fork-<version>-<commit>` (a name `pi update` never prunes), checks that it runs, and makes it the
# current version. The previous release stays; to roll back, write its name into install/current-version.
#
# Usage: scripts/fork-install-local.sh [--no-build]
set -eu

repo=$(cd "$(dirname "$0")/.." && pwd)
root=${PI_MANAGED_INSTALL_ROOT:-$HOME/.pi/agent/install}
build=1
[ "${1:-}" = "--no-build" ] && build=0

if [ ! -f "$root/managed-install.json" ]; then
	echo "No managed Pi install at $root (managed-install.json missing)." >&2
	exit 1
fi

node_major=$(node -p 'process.versions.node.split(".")[0]')
if [ "$node_major" -lt 22 ]; then
	echo "Node 22.19 or newer is needed on PATH; this is $(node --version)." >&2
	exit 1
fi

cd "$repo"
if [ -n "$(git status --porcelain)" ]; then
	echo "Note: the checkout has uncommitted changes; they are installed too." >&2
fi
if [ "$build" = 1 ]; then
	npm run build:offline
fi

version=$(node -p 'require("./packages/coding-agent/package.json").version')
commit=$(git rev-parse --short HEAD)
name="fork-$version-$commit"
release="$root/releases/$name"
if [ -e "$release" ]; then
	echo "$name is installed already; making it current."
	printf '%s\n' "$name" > "$root/current-version"
	exit 0
fi

# pi-coding-agent and the workspace packages it depends on, transitively.
packages=$(node -e '
const fs = require("fs");
const dirs = fs.readdirSync("packages").map((d) => `packages/${d}`).filter((d) => fs.existsSync(`${d}/package.json`));
const byName = Object.fromEntries(dirs.map((d) => [require(`./${d}/package.json`).name, d]));
const seen = new Set();
const walk = (name) => {
	if (seen.has(name)) return;
	seen.add(name);
	const p = require(`./${byName[name]}/package.json`);
	for (const dep of Object.keys({ ...p.dependencies, ...p.optionalDependencies, ...p.peerDependencies }))
		if (byName[dep]) walk(dep);
};
walk("@earendil-works/pi-coding-agent");
console.log([...seen].map((n) => byName[n]).join(" "));
')

mkdir -p "$root/staging"
stage=$(mktemp -d "$root/staging/fork-XXXXXX")
trap 'rm -rf "$stage"' EXIT
mkdir "$stage/tarballs"
for dir in $packages; do
	npm pack --ignore-scripts --silent --pack-destination "$stage/tarballs" "./$dir" > /dev/null
done

# The installer's package.json, every workspace package taken from its tarball (also where another depends on it).
FORK_COMMIT=$commit node -e '
const fs = require("fs");
const [stage] = process.argv.slice(1);
const template = require("./packages/coding-agent/install-lock/package.json");
const tarballs = fs.readdirSync(`${stage}/tarballs`);
const packages = process.argv.slice(2);
const local = {};
for (const dir of packages) {
	const { name, version } = require(`./${dir}/package.json`);
	const file = `${name.replace("@", "").replace("/", "-")}-${version}.tgz`;
	if (!tarballs.includes(file)) throw new Error(`no tarball ${file}`);
	local[name] = `file:./tarballs/${file}`;
}
const pkg = {
	...template,
	version: `${template.version}-fork.${process.env.FORK_COMMIT}`,
	description: "Lockfile root of the fork, installed by scripts/fork-install-local.sh.",
	dependencies: { "@earendil-works/pi-coding-agent": local["@earendil-works/pi-coding-agent"] },
	overrides: { ...template.overrides, ...local },
};
fs.writeFileSync(`${stage}/package.json`, `${JSON.stringify(pkg, null, "\t")}\n`);
' "$stage" $packages

(cd "$stage" && npm install --ignore-scripts --omit=dev --include=optional --no-fund --no-audit --loglevel=error --progress=false)

installed=$("$stage/node_modules/.bin/pi" --version)
echo "Built release runs: pi $installed"

mv "$stage" "$release"
trap - EXIT
printf '%s\n' "$name" > "$root/current-version.tmp"
mv "$root/current-version.tmp" "$root/current-version"
echo "pi is now $name. Releases kept in $root/releases:"
ls "$root/releases"
