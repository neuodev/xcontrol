# Working agreements

## Working in stages

- Split any change larger than one focused edit into stages, each building and passing alone.
- Before each stage, brief the user on what you'll do and deliberately won't; then start at once.
- Never commit, nor stage (`git add`), unless the user said "commit" for that change; a stage
  approved, or "continue", is not it. Once a stage is done, stop, brief the user (what changed,
  what was checked, what is left open), and wait for their word before the next stage.
- Never start the extension's watcher (`pnpm dev`, Vite): the user does.
- Never block on a long command (tests, checks, typechecks, lints, builds): run it in the
  background and go on as if it passed, or answer the user; never wait or poll for it (no `sleep`,
  no `until` loop): read its result when it reports, and fix what failed then.

## Project

Xcontrol is a Chrome extension (MV3) that gives the user back control over their social media
usage, for personal use by a few friends: one extension, one version, no store listing. A pnpm
workspace, linted and formatted by Biome from the root: the extension is the root package, built
by Vite; `scripts/` (`@xcontrol/scripts`) holds the tooling around it, TypeScript run by tsx
(`pnpm release`), its pure rules tested beside it (`scripts/src/**/*.test.ts`).

- Its UI (React, Vite, Tailwind) follows DESIGN.md; its service worker is `src/background.ts`.
- `pnpm build` writes `dist`, loaded once from chrome://extensions → "Load unpacked";
  `pnpm dev` rebuilds it on every change and it reloads itself (see Build and reload).
- Pure rules (what counts as a visit, when a limit is reached) live apart from Chrome's APIs,
  in their own modules, so vitest tests them without a browser (`src/**/*.test.ts`); what needs
  Chrome is checked by loading the extension.

## Code style

- Write clean, declarative code, documented above each function, type, constant and field, and
  each group of body lines that computes or decides something (JSDoc `/** … */`, `//` for a
  one-line aside). Write comments plainly: whole sentences in everyday words saying what it does
  and why, its rules as a list, what it takes and returns, and an example in real values
  (`4 steps → (1200 − 2 × 80 − 3 × 60) / 4 = 215 px`), never shorthand to decode. A body too long
  to document so is split into named functions.
- Names say exactly what they are, never vague (`attempt`, `found`, `data`, `each`) or two things
  (`runOrToast`): a function's a verb for the one thing it does (`toastFailure`), a variable's or
  constant's what it holds (`blockedSites`); a field, parameter or input is one word when one says
  it, nesting what shares a word (`{ limit: { minutes, days } }`); a map (`Record`, `Map`) is
  `<value>By<key>`, the value singular (`minutesBySite`).
- A function takes three parameters at most: more become one object, two with a boolean too.
- No magic numbers: one that means something (a threshold, a limit) is a named constant giving
  its unit (`if (spent > MAX_DAILY_MINUTES)`); plain arithmetic needs none (`i + 1`).
- Migrate as you go: a change brings each file it touches up to these rules, ahead of the change
  itself (in a file over 500 lines, only the functions it changes).
- Enum values are lower kebab-case in every format: `in-progress`, never `in_progress`.
- File names are one lower-case word, the folder carrying the context (`limits/daily.ts`, not
  `limits-daily.ts`), but for names a tool fixes (`vite.config.ts`, `manifest.json`).
- Check only what you changed, never the whole project: Biome and vitest on the files touched,
  `tsc` once for the project.

## Editing files

- Author files with Write and Edit, never heredocs, `sed -i` or `echo >`: Bash only runs things,
  the project's binaries through `pnpm exec`, never `npx`.
- A doc file (`*.md`) never grows beyond 250 lines, whatever it costs: when one grows, don't
  append to it; reframe it and reword it tighter, so it says everything it must within the limit.

## TypeScript

- Import local modules through `@/` with no extension: `@/config`, not `./config.js`.
- A one-statement `if` is one line, braceless: `if (!value) throw new Error("API_URL must be set");`
- No placeholder fallbacks (`?? ""`, `|| 0`) over a missing value: handle it, or return `null`.
- Use `safe` from `xerror-js`, never `try`/`catch`: one promise is `safe(save(row))`; a function
  only for a block of statements, one handed in as a value, or a retry policy (`"3x/500ms/2/5s"`).
  Read the Result by Rust's names: `isErr()`, `err()`, `unwrap()`, `expect("saving")`.
- A condition never does the work it tests: an awaited or changing call goes into a `const` named
  for its answer (`const saved = await save(row); if (!saved) …`); a mere read stays inline.
- Never cast (`as T`): parse unknown data (storage, messages, pages) with a strict zod schema
  (`z.strictObject`), its type `z.infer<typeof Schema>`. Never index arrays with `[i]`: `.at(i)`,
  handling its `undefined`.
- An id is never a plain `string`: each kind has a branded schema in `src/ids.ts`
  (`SiteIdSchema`, `SiteId`), parsed where the string enters (storage, a message, an event).
- Minimise destructuring: read a field where it is used (`item.leave`), not unpacked into locals;
  destructure only a tuple's items and a function's object parameter.
- Logic over arrays and objects is remeda's (`pipe`, `filter`, `firstBy`, `times`…): never a loop,
  `reduce` or helper of our own that one of its utils already is.
- A ternary only for a simple one-line expression; anything longer (nested, multi-line, JSX
  branches, an `await`) becomes a small function or component with early returns.

## React

- Compose declaratively: a component reads as its parts (`<Header />`, `<Limits />`), each
  deciding itself whether to render; shared UI takes what varies as props and embeds anywhere.
- No `&&` or ternaries in JSX; branch with flat early-return `if`s. A `.map` renders one
  component per item (`items.map((item) => <Item key={…} item={item} />)`), never inline markup.
- Loading: a skeleton in the content's shape at first (never "Loading…", but `sr-only`); after,
  the last answer, kept, reloaded behind a bar `Spinner` (or `Button`'s `busy`).
- Every action is optimistic, as a rule of thumb: it shows at once (`useOptimistic`, or a hook of
  `hooks/optimistic/`, home of every such hook), the action runs, then it awaits the reload,
  holding until the truth replaces it; a failure toasts, the reload undoes it. A blocking action
  (waiting on its answer to show it) in a file you touch is made optimistic too, related or not.
- No `{/* … */}` in JSX: explain markup above the component, or in a small component's name.
- Classes varying by a prop or state are `cva` variants (`className={row({ open })}`), never a
  function, record, ternary or template string picking them; their type is `VariantProps`'.

## Build and reload

- One extension, built to `dist`: no channels, no dev copy. `manifest.json` is copied as it is,
  its `version` the one place the version is written; bump it in every change you share.
- Hot reload: `pnpm dev` (`vite build --watch`) builds the same `dist`; each build, once
  written, writes a new stamp to `dist/build.txt` (Vite's `stamped` plugin). The service worker
  reads it from its own files every second (`src/reload.ts`) and calls `chrome.runtime.reload()`
  when it changes, so a change shows without pressing reload on its card. Never the network:
  a failed connection is an error Chrome shows on the extension's card.
- Only a watched build checks: `watched` writes `import.meta.env.WATCHED` into the build, and
  `src/background.ts` starts `src/reload.ts` only when it is true, so `pnpm build`, the copy a
  friend loads, never does.
- Releases: `pnpm release` (`scripts/src/release.ts`) publishes `main` as pushed on GitHub as
  `v<version>`, with notes from the commits' subjects (so write them for users) and
  `xcontrol.zip`, built apart from `dist`. Run it only when the user asks; `--dry-run` publishes
  nothing, to check it.

## Design

- All UI follows [DESIGN.md](DESIGN.md) (colours, typography, radii, spacing, components, do's
  and don'ts): its tokens, never ad-hoc values. Read it before building or changing a screen.
- The tokens, Tailwind setup and primitives (`Button`, `Notice`, `Skeleton`, `Pill`, `Select`,
  `Page`) live in `src/ui/`; a new primitive goes there, not in a screen.
- The X mark lives in `brand/`: use `Logo` and `Mark`, never a hand-drawn copy.
- Charts are Recharts' own, configured and styled, drawn by hand only where it can't.
- An overlay taking focus (a dialog, a picker) dims what is behind it with the full `scrim`.
- A page's one primary action is the labelled primary `Button`, its `icon` before its label
  (`⏸ Pause`), shown disabled rather than hidden; every other action is an `IconButton`.

## Dependencies

- Pin exact versions (`"zod": "4.6.5"`, never `^` or `~`): `savePrefix: ""` makes `pnpm add` do
  it, hand edits must too.

## Commits

- [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <summary>`
  (`feat(limits): block a site once its daily minutes are spent`; types `feat`, `fix`, `docs`,
  `refactor`, `perf`, `test`, `build`, `ci`, `chore`), scoped to the one area it stays in, else
  none; imperative, lower case, no period. Breaking: `!` and a `BREAKING CHANGE:` footer.
- Never mention the agent that wrote the change: no `Co-Authored-By:` trailer, no "Generated
  with" line, no agent or model name, in a commit message or anywhere else.
- Commit only when the user says to commit (see Working in stages), never on your own.
- No branches and no PRs: commit straight to `main`, and push it (`git push origin main`) once
  committed.
