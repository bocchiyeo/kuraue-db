# AGENTS.md

Instructions for AI coding agents working in **KuraueDB** (`kuraue-db`).

## Project Overview & Layout

KuraueDB is a static single-page app built with **Quasar 2** and **Vue 3**, deployed to GitHub Pages using hash routing (`vueRouterMode: 'hash'` in `quasar.config.js`, with `publicPath` set to `/<repo>/` in GitHub Actions and `/` locally).

Key files and directories:

- `src/data/front-matter.js` — Shared front matter parser and required-field checks.
- `src/data/climbs.json` — Normalized mountain-to-climbers relation map (source of truth for cross-references).
- `src/data/climbs/` — `validate.js` (pure validator and bidirectional indexer) and `index.js` (`getClimbersForMountain`, `getMountainsForCharacter`). Import as `../data/climbs/index.js` — bare `../data/climbs` resolves to `climbs.json` in Vite.
- `src/data/mountains/` — One `.md` profile per mountain (auto-loaded by `index.js`), plus `parse.js` and `filters.js` (pure filter predicates and URL query parsing/serialization).
- `src/data/characters/` — One `.md` profile per character (auto-loaded by `index.js`), plus `parse.js`.
- `src/utils/markdown.js` — Minimal built-in Markdown renderer for profile bodies.
- `scripts/validate-content.mjs` — Node CLI validator (`npm run validate`) that imports `parse.js` and `climbs/validate.js` directly to check all profiles and climb mappings before deploy.
- `tests/` — Zero-dependency `node:test` unit tests (`npm test`), including `filters.test.mjs`.
- `src/pages/` — `IndexPage.vue`, `MountainsPage.vue`, `MountainPage.vue`, `CharactersPage.vue`, `CharacterPage.vue`, `ErrorNotFound.vue`.
- `src/components/` — Shared UI components (`MountainCard`, `CompactMountainCard`, `CharacterCard`, `HomeCharacterCard`, `ClimberChip`, `CharacterPortrait`, `CharacterArtCredit`, `ActionButton`, `FilterSelect`).
- `src/boot/theme.js` & `src/composables/useTheme.js` — Theme initialization (OS `prefers-color-scheme` detection + live syncing, `localStorage` override, cross-tab `storage` sync, Quasar `Dark` sync, `<meta name="theme-color">` update).
- `src/composables/useMountainFilters.js` — Reactive mountain archive filter state synced with URL query keys (`q`, `season`, `difficulty`, `climbers`), with debounced search.
- `src/layouts/MainLayout.vue`, `src/router/`, `src/css/` — App shell (including the header theme toggle), hash routes/transitions, global SCSS (`app.scss` with semantic `:root` / `:root[data-theme='dark']` tokens, `quasar.variables.scss`).

Keep `src/data/*/parse.js`, `src/data/mountains/filters.js`, `src/data/climbs/validate.js`, and `src/data/front-matter.js` free of Vite-only APIs (such as `import.meta.glob`) so `scripts/validate-content.mjs` and `tests/` can run them directly in Node.

## Content & Formatting Invariants

### Profile Front Matter (JSON-per-line, NOT YAML)

Profile files in `src/data/mountains/*.md` and `src/data/characters/*.md` use a custom front matter block between two `---` lines:

- Each line is `key: <JSON value>` — **not YAML**.
- String values must be double-quoted JSON strings (escape internal `"` as `\"`).
- `order` is a bare integer (e.g., `order: 2`), not quoted.
- One field per line; no blank lines or comments inside front matter.
- `slug` must match the filename without `.md`.
- Both `slug` and `order` must be unique within each collection.
- Mountain `episodes` must match `S[1-4] Ep(s) <n>` with optional ranges (`–` or `-`) and `, Ep(s) <n>` parts, separated by `; ` (e.g., `"S1 Ep 8–10; S4 Ep 7"`).
- Mountain `difficulty` must be one of `Easy`, `Easy to moderate`, `Moderate`, `Moderate to strenuous`, or `Strenuous` (`DIFFICULTY_VALUES` in `src/data/mountains/filters.js`).
- Character `accent` must be `#rrggbb`, optional `image` must start with `https://`, and the body introduction must be non-empty.

### Climb Cross-References (`src/data/climbs.json`)

- Maps each mountain slug to a non-empty array of profiled character slugs (do not put unprofiled supporting characters in `climbs.json`).
- Strict mountain coverage: every mountain profile in `src/data/mountains/*.md` must have an entry in `src/data/climbs.json`. Characters with zero mountains are allowed.
- No duplicate character slugs per mountain entry.
- Both directions are derived at runtime by `src/data/climbs/index.js`, sorted by canonical `order`, and verified by `npm run validate`.

### Never Run Prettier on Profile Markdown

- **Do not format `src/data/**/*.md` with Prettier.** They are intentionally listed in `.prettierignore`.
- Prettier treats front matter as YAML and rewrites double quotes to single quotes (breaking `JSON.parse`), and converts `*italic*` to `_italic_`, which `src/utils/markdown.js` does not support.

### Restricted Markdown Subset (`src/utils/markdown.js`)

Profile bodies are rendered by a small custom renderer, not a full Markdown parser:

- **Supported:** `#`, `##`, `###` headings; paragraphs separated by blank lines (lines within a paragraph join with spaces; no hard line breaks); flat `- ` bullet lists; `> ` blockquotes; fenced ` ``` ` code blocks; inline `` `code` ``, `**bold**`, `*italic*`, and `[text](url)` links starting with `http://`, `https://`, or `/`.
- **Unsupported (do not use):** nested lists, numbered lists, tables, `_underscore italics_`, `####` headings, Markdown images (`![...](...)`), and raw HTML (all text is HTML-escaped).

### Mountain Profile Body Header Sync

Every mountain profile body starts with:

1. `# Name (Japanese name)` on line 1.
2. Quick-fact lines: `**Elevation:**`, `**Location:**`, and `**Anime appearances:**` (`**Anime appearance:**` also works).

`MountainPage.vue` strips line 1 (`# ...`) and those three quick-fact lines at render time because the hero and fact strip render the front matter fields. **Always keep these body header lines in sync with the front matter** so the raw file remains accurate standalone. Preserve the `## Sources` link list and closing italic disclaimer line.

## UI, Mobile & Browser Guardrails

- **Prevent iOS Safari input auto-zoom:** Keep `<input>` and `<select>` form controls at `font-size: 16px` or larger on mobile (see `src/pages/MountainsPage.vue`), because iOS Safari auto-zooms into fields under `16px` on focus.
- **Keep pinch-zoom enabled:** Do not add `maximum-scale=1` or `user-scalable=no` to the viewport `<meta>` tag in `index.html`.
- **Safari 14 compatibility:** `quasar.config.js` targets `safari14`. Avoid relying solely on CSS features missing in Safari 14 (such as `aspect-ratio` and `color-mix()`) without fallbacks or `@supports` guards (follow the patterns in `CharacterCard.vue`, `CharacterPortrait.vue`, `HomeCharacterCard.vue`, and `CharacterPage.vue`).
- **Motion:** Maintain `@media (prefers-reduced-motion: reduce)` support in `src/css/app.scss`, and keep `.reveal` using `animation-fill-mode: backwards` (not `both`) so hover transforms still work after reveal animations finish.
- **Theming:** Use the semantic CSS custom properties from `src/css/app.scss` (`--bg-*`, `--text-*`, `--border-*`, `--shadow-*`, `--focus-ring`, `--mix-*`) instead of hardcoding light-mode hex colors so components support both light and Deep Forest Night dark themes cleanly. Keep `index.html`'s inline anti-FOUC script and `STORAGE_KEY` in `src/composables/useTheme.js` in sync (`kuraue-db-theme`).

## Commands & Verification

Requires Node `^22.22.0`, `^24.11.0`, `^26`, `^28`, or `^30` (CI runs Node 24).

- **Local preview:** `npm run dev` (or `npx quasar dev -p 9123` to use a fixed port).
- **Format non-profile files:** `npm run format` (respects `.gitignore` and `.prettierignore`).
- **Before committing / CI checks:** Run all four checks (matching `.github/workflows/ci.yml` and `.github/workflows/deploy.yml`):

```bash
npm run lint && npm run validate && npm test && npm run build
```

Always run `npm run validate` after editing profiles: profiles are parsed in the browser at runtime, so `npm run build` alone will succeed even when a profile is broken.
