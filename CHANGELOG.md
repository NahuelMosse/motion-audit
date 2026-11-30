# Changelog

## Unreleased

- Faster audits, same findings: the confirmation re-measures of a flagged control (and of the scroll pass) stop as soon
  as the majority is reached instead of always running `CONFIRM_RUNS - 1` times (an `unresolved` check still gets all of
  them), and the wait after a reload of an already-loaded URL ends once the DOM has been still for 100 ms
  (`RELOAD_QUIET_MS`, at most the previous 250 ms). The first load of a URL keeps the fixed 800 ms hydration wait, which
  also covers client-side redirects. The frame-noise calibration already runs once per audit. Measured on the `bad`
  fixture with `--interact`: 42.6 s and 39.8 s before, 31.8 s and 31.2 s after, with identical finding ids.
- `audit(url)` and the CLI fail with a clear message and the command to run (`npx playwright install chromium`) when
  Playwright's Chromium is not installed, instead of Playwright's raw "Executable doesn't exist".
- Internal: the browser launch, the cleanup and the frame-noise calibration are separate functions of `audit.mts`, and the
  remaining fixed waits (400 ms after a navigating gesture, 150 ms calibration steps) are named in `constants.mts`.
- Coverage: `npm run test:coverage` (c8 over the unit tests) fails below the measured floor of 55% lines, 87% branches and
  62% functions; CI runs it on Linux with Node 24. New browser tests run the page scripts (`reachability`,
  `describeElement`, `cssPath`, `denyReason`, `ungatedHoverMotion`, `hasReducedMotionRule`, `invisibleContent`,
  `devSignals`) in Chromium.
- Lint and format with Biome (`npm run lint`, run by the `static` job): `src/`, the tests and the repository scripts are
  formatted by it. No behavior change.
- The tests and their helpers are TypeScript (`.mts`), run by Node's type stripping (`node --experimental-strip-types`)
  and type-checked by `npm run typecheck` together with `src/`. They import the compiled library through the
  `#lib/*.mjs` subpath imports of `package.json`, which resolve to the declarations in `types/` for the type-check. No
  behavior change.
- The library is written in strict TypeScript under `src/` and compiled by `npm run build` into
  `skills/motion-audit/scripts/lib/` (JavaScript) and `types/` (declarations). Both are committed, so the installed
  skill and the npm package run the same entry points on Node 22.12 or later; CI and the release workflow fail when
  they are not what `npm run build` produces. No behavior change.

## 1.1.0

- CLI: without a URL the audit takes `APP_URL`; a page on the internet that answers a bot wall or an error page
  (status 400 or more, a challenge title or text) exits 2 instead of being audited; `--frames` with no selector
  takes the `--click` target (a usage error without `--click`).
- TypeScript declarations for the library entry (`types` condition in `exports`, generated into `types/` from the
  JSDoc of the public API).
- CI: lint (`node --check` over every `.mjs`), a type-check of the whole tree and a check that `types/` is up to
  date; the workflow test accepts any `actions/checkout` and `actions/setup-node` major from 5 on.
- The skill directory carries its own `LICENSE` and `NOTICES.md`.
- `1.0.1-rc.0` (npm dist-tag `next`) only tested trusted publishing: it has no code changes.

## 1.0.0

First release as an installable plugin and as the npm package `motion-audit`. The package ships the
`skills/motion-audit` directory (CLI, library and skill together); `bin` and `exports` point inside it.

- Skill `motion-audit` and CLI `motion-audit`: per-frame measurement of hover, press and keyboard focus,
  click transitions, interruption, scroll, long frames and reduced motion in Chromium.
- Observe-only by default (real hover, `:active` and `:focus-visible` forced over CDP); `--interact`
  adds real presses and toggle probes behind a denylist, with a fresh page load between probes, an even
  number of clicks per toggle and a stop when a gesture navigates.
- Coverage contract: `audited N of M`, skips with reasons, exit 2 when nothing was audited,
  `--min-coverage`.
- The tracer follows nodes mounted during a recording (portals, conditionally rendered overlays);
  Animation-object restart detection; interruption analysis normalised by time; flaky kinds kept only
  when two of three runs agree.
- Config file with bands, duration tokens, per-kind severity and ignores, all requiring a reason;
  default profile where `no-entrance` is info and opt-in and missing press or hover on links and inputs
  is never an error.
- `audit(pageOrUrl, options)` accepts a Playwright `page`; `--storage-state`, `--wait-for`, redirect
  detection, hit-testing, inner scroll containers, hidden-until-hover controls, development-build
  detection, long-frame attribution from LoAF scripts.
- JSON report `schemaVersion: 1` with coverage and `loafSupported`; stable `kind:hash` finding ids,
  `--baseline`, `compare <ref.json> <mine.json>`.
- Argument validation (`--help` exits 0, unknown options and invalid numbers exit 2); Playwright is
  resolved from `PLAYWRIGHT_ROOT`, then the working directory, with real load errors surfaced and a 1.59
  minimum; reports go to a temp directory unless `--out` is given.
- Packaging: Claude Code plugin and marketplace manifests, `references/fixes.md`, trigger evals, unit and
  fixture tests, CI on Linux, Windows and macOS.
