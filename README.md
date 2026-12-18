# Xcontrol

A Chrome extension that gives you back control over your social media usage.

## Install

In Chrome, Edge, Brave or Arc:

1. Download [xcontrol.zip](https://github.com/neuodev/xcontrol/releases/latest/download/xcontrol.zip),
   the latest release, and unzip it where it will stay, such as your Documents: it makes an
   `xcontrol` folder.
2. Open chrome://extensions (edge://extensions in Edge) and turn on "Developer mode".
3. Press "Load unpacked" and pick that `xcontrol` folder.

To update, delete that folder, unzip the new release's `xcontrol.zip` in the same place, and
press reload on Xcontrol's card. Keep the path: Chrome tells an unpacked extension by its
folder, so one loaded from elsewhere is a second copy, starting without your settings.

## Build it yourself

Node 24 (`.nvmrc`) and pnpm 11, then:

```sh
pnpm install
pnpm build
```

Load the `dist` folder as above. After pulling a new version, run `pnpm build` again and press
reload on its card.

## Develop

```sh
pnpm dev
```

Rebuilds `dist` on every change, and the extension reloads itself after each build: load `dist`
once as above, then leave it. `pnpm test`, `pnpm typecheck` and `pnpm lint` check it, the
extension and `scripts/` alike.

- [AGENTS.md](AGENTS.md): how we work on it (stages, code style, commits).
- [DESIGN.md](DESIGN.md): its design system.

## Release

1. Bump `version` in `manifest.json`, commit, and push `main`.
2. Run `pnpm release`, signed in to GitHub's CLI (`gh auth login`).

It releases `main` as pushed, refusing uncommitted changes, an unpushed commit or a version
already released. It lints, typechecks and tests, builds into `tmp/release/` (leaving `dist`
alone), and publishes the GitHub release `v<version>` with `xcontrol.zip` and notes listing
the `feat`, `fix` and `perf` commits since the last release. `pnpm release --dry-run` does all
but publishing, without checking git, so the archive and `tmp/release/notes.md` can be looked
at first.

![](https://ahmedghait.com/api/visit/xcontrol)
