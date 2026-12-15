# Xcontrol

A Chrome extension that gives you back control over your social media usage.

## Install

Node 24 (`.nvmrc`) and pnpm 11, then:

```sh
pnpm install
pnpm build
```

In Chrome, open chrome://extensions, turn on "Developer mode", press "Load unpacked" and pick
the `dist` folder. After pulling a new version, run `pnpm build` again and press reload on its
card.

## Develop

```sh
pnpm dev
```

Rebuilds `dist` on every change, and the extension reloads itself after each build: load `dist`
once as above, then leave it. `pnpm test`, `pnpm typecheck` and `pnpm lint` check it.

- [AGENTS.md](AGENTS.md): how we work on it (stages, code style, commits).
- [DESIGN.md](DESIGN.md): its design system.
