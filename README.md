# KuraueDB

KuraueDB is a fan-made guide to the real mountains climbed in the anime _Yama no Susume_
(_Encouragement of Climb_). Each mountain has a profile with quick facts, the episodes it appears
in, a short write-up of the climb and links to sources. It is a static single-page app built with
Quasar 2 and Vue 3.

**Live site:** <https://bocchiyeo.github.io/kuraue-db/>

This is an unofficial fan project. _Yama no Susume_ and its characters belong to their copyright
holders; character art is linked from the official sites (see
[Images and attribution](#images-and-attribution)).

## Contents

- [Features](#features)
- [Content scope](#content-scope)
- [Adding or editing a mountain](#adding-or-editing-a-mountain)
- [Adding or editing a character](#adding-or-editing-a-character)
- [Linking characters and mountains](#linking-characters-and-mountains)
- [Supported Markdown](#supported-markdown)
- [Images and attribution](#images-and-attribution)
- [Development](#development)
- [CI and deployment](#ci-and-deployment)
- [Project structure](#project-structure)

## Features

- **Home** (`#/`): a hero with two buttons, _Explore the mountains_ and _Meet the characters_,
  that scroll down to those sections of the page; the first three mountains by `order` with a
  link to the full archive; and a light _Meet the characters_ teaser: a round head-and-shoulders
  crop of each character's official art with their name, linking to that character's page, plus a
  link to the Characters page and the art credit.
- **Mountain archive** (`#/mountains`): every profile as a card. A search box matches the name,
  Japanese name, region, episodes and summary; multi-select dropdowns filter by anime season
  (_Season 1_–_3_ or _Next Summit_, matching any selected), difficulty (_Easy_, _Moderate_,
  _Strenuous_, with range labels matching both ends), and characters who climbed together (matching
  all selected). Active filters appear as removable chips and sync to the URL query (`q`, `season`,
  `difficulty`, `climbers`).
- **Mountain pages** (`#/mountains/<slug>`): photo header with name, Japanese name, summary,
  region and photo credit; a fact strip (elevation, difficulty, best season, episodes); a _Climbed
  by_ strip linking to each character who climbed it; the article and its sources; links to the
  previous and next mountain by `order`; and the character art credit below. An unknown slug shows
  a "Trail not found" message.
- **Theme toggle**: a sun/moon button in the header switches between light and _Deep Forest Night_
  dark mode. On first visit it follows the operating system's colour scheme (and stays in sync if
  it changes); manual toggles are saved in `localStorage`.
- **Characters** (`#/characters`): the full listing. Each card shows the character's official
  full-body art with their name, Japanese name and role underneath, and links to their page.
- **Character pages** (`#/characters/<slug>`): full-body portrait with name, Japanese name, role
  and introduction, a _Mountains climbed_ log linking to each mountain they climbed, and links to
  the previous and next character by `order`. An unknown slug shows a "Climber not found" message.

## Content scope

- Mountain profiles document identifiable climbs from anime seasons 1–4 (Season 4 is _Next
  Summit_).
- A profile's `episodes` field lists only episodes with new on-screen climbing footage.
  Appearances in recap episodes alone are not listed.
- OVA locations are not included unless an actual climb is depicted.
- Elevation, difficulty and best season are general geographic references, not details stated
  by the anime.

## Adding or editing a mountain

Each mountain is one Markdown file in `src/data/mountains/`. Front matter at the top supplies the
card and fact-strip fields; the body is the article. Every `.md` file in the folder is loaded
automatically, so there is no list to register a new profile in.

The file name is the slug: `src/data/mountains/takao-san.md` must have `slug: "takao-san"`, and
the page is served at `#/mountains/takao-san`.

### Front matter format

The front matter sits between two `---` lines. It is not YAML: each line is `key: <JSON value>`.

- String values are JSON strings, so use double quotes and escape any `"` inside as `\"`.
- `order` is a bare integer (`order: 2`), not quoted.
- One field per line, with no blank lines or comments.

| Field          | Required | Format and use                                                                                                                                                                                                       |
| -------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `order`        | Yes      | Integer, unique among mountains. Sets archive order, previous/next links, and the first three shown on the home page.                                                                                                |
| `slug`         | Yes      | Must equal the file name without `.md`. Used in the URL.                                                                                                                                                             |
| `name`         | Yes      | English name, e.g. `"Mt. Takao"`.                                                                                                                                                                                    |
| `japaneseName` | Yes      | Japanese name, e.g. `"高尾山"`.                                                                                                                                                                                      |
| `region`       | Yes      | Shown on the card and page header, e.g. `"Hachioji, Tokyo"`.                                                                                                                                                         |
| `elevation`    | Yes      | Text, e.g. `"599 m"` or `"1,977 m"`.                                                                                                                                                                                 |
| `difficulty`   | Yes      | Must be one of `Easy`, `Easy to moderate`, `Moderate`, `Moderate to strenuous` or `Strenuous`.                                                                                                                       |
| `bestSeason`   | Yes      | Text, e.g. `"Year-round (best in autumn)"`.                                                                                                                                                                          |
| `episodes`     | Yes      | Seasons separated by `; `, each `S1`–`S4` then `Ep <n>` (or `Eps <n>`) with an optional range and extra `, Ep <n>` parts, e.g. `"S1 Ep 8–10; S4 Ep 7"` or `"S3 Ep 2, Ep 13"`. Ranges may use an en dash or a hyphen. |
| `summary`      | Yes      | One sentence for the card and page header.                                                                                                                                                                           |
| `image`        | Yes      | Photo URL. For Wikimedia Commons use `https://commons.wikimedia.org/wiki/Special:FilePath/<file>?width=1400`.                                                                                                        |
| `photoSource`  | No       | Link to the photo's source page (for Commons, the `File:` page) for author and licence. Without it the page labels the photo "Illustrative landscape".                                                               |

### Body structure

Mountain profiles follow this layout:

1. A title line: `# Name (Japanese name)`. It must be the first line of the body.
2. Three quick-fact lines: `**Elevation:**`, `**Location:**` and `**Anime appearances:**`
   (`**Anime appearance:**` also works). The page hides the title and these lines because the
   header and fact strip already show the same information from the front matter. Keep them in
   sync anyway, so the file reads correctly on its own.
3. The article: what happens on the climb, followed by practical notes for visiting hikers (some
   profiles use a `**For hikers:**` paragraph).
4. A `## Sources` heading with a `-` list of links.
5. The closing disclaimer line used in every profile, in italics with asterisks.

### Example

Trimmed from `src/data/mountains/takao-san.md`:

<!-- prettier-ignore -->
```markdown
---
order: 2
slug: "takao-san"
name: "Mt. Takao"
japaneseName: "高尾山"
region: "Hachioji, Tokyo"
elevation: "599 m"
difficulty: "Easy"
bestSeason: "Year-round (best in autumn)"
episodes: "S1 Ep 8–10; S4 Ep 7"
summary: "Aoi's first proper hike with Hinata, where the pair meet Kokona on the Route 6 descent."
image: "https://commons.wikimedia.org/wiki/Special:FilePath/<file>.jpg?width=1400"
photoSource: "https://commons.wikimedia.org/wiki/File:<file>.jpg"
---

# Mt. Takao (高尾山)

**Elevation:** 599 m
**Location:** Hachioji, Tokyo
**Anime appearances:** Season 1, episodes 8–10; *Next Summit*, episode 7

Takao is where Aoi's hiking life really begins. ...

## Sources

- [Official Next Summit episode 7 synopsis](https://yamanosusume-ns.com/story/07.html)
- [Wikipedia: List of Encouragement of Climb episodes](https://en.wikipedia.org/wiki/List_of_Encouragement_of_Climb_episodes)

*Elevation and general route difficulty are geographic references, not details stated by the anime. Always check official access and conditions.*
```

Run `npm run validate` after any change (see [Development](#development)).

## Adding or editing a character

Each character is one Markdown file in `src/data/characters/`, using the same front matter format
as mountains. The slug must equal the file name: `src/data/characters/aoi-yukimura.md` is served
at `#/characters/aoi-yukimura`.

| Field          | Required | Format and use                                                                              |
| -------------- | -------- | ------------------------------------------------------------------------------------------- |
| `order`        | Yes      | Integer, unique among characters. Sets the grid order and previous/next links.              |
| `slug`         | Yes      | Must equal the file name without `.md`. Used in the URL.                                    |
| `name`         | Yes      | English name. Its initials are shown when there is no portrait.                             |
| `japaneseName` | Yes      | Japanese name, shown on the listing card and character page.                                |
| `role`         | Yes      | Short tagline shown on the listing card and character page, e.g. `"The reluctant climber"`. |
| `accent`       | Yes      | Accent colour as `#rrggbb`, used to tint the portrait background.                           |
| `image`        | No       | Portrait URL; must start with `https://`. Without it, the initials are shown instead.       |

The body is a short introduction, shown on the character page, and must not be empty. Headings in
it are dropped, because the page already has its own heading.

<!-- prettier-ignore -->
```markdown
---
order: 1
slug: "aoi-yukimura"
name: "Aoi Yukimura"
japaneseName: "雪村あおい"
role: "The reluctant climber"
accent: "#6f9bc4"
image: "https://yamanosusume-ns.com/core_sys/images/main/cont/chara/aoi_stand.png"
---

Shy and happiest indoors, Aoi starts high school wanting a quiet life of crafts and staying home.

Reconnecting with Hinata changes that. ...
```

## Linking characters and mountains

Relationships between mountains and characters live in `src/data/climbs.json` rather than inside
the Markdown profiles. It maps each mountain slug to an array of profiled character slugs:

```json
{
  "tenran-zan": ["aoi-yukimura", "hinata-kuraue", "kaede-saito", "kokona-aoba"]
}
```

The app derives both directions from this single file (`src/data/climbs/index.js`), sorting climbers
by character `order` and mountains by archive `order`. Import it explicitly as
`../data/climbs/index.js`, because a bare `../data/climbs` resolves to `climbs.json` in Vite.

`npm run validate` enforces strict coverage and referential integrity:

- Every mountain profile must have a non-empty entry in `src/data/climbs.json`.
- Every mountain key and character slug must match an existing profile (unprofiled supporting
  characters are not listed).
- Duplicate character slugs within a mountain entry are rejected.
- A character may have zero mountains; their page hides the _Mountains climbed_ section cleanly.

## Supported Markdown

Profile bodies are rendered by a small built-in renderer (`src/utils/markdown.js`), not a full
Markdown library. It supports:

- Headings `#`, `##` and `###`.
- Paragraphs separated by blank lines. Lines within a paragraph are joined with spaces; there are
  no hard line breaks.
- Bullet lists with `- ` (not nested).
- Blockquotes with `> `, one per line.
- Fenced code blocks with ` ``` `.
- Inline `` `code` ``, `**bold**`, `*italic*` and `[links](https://...)`. Links must start with
  `http://`, `https://` or `/`, and open in a new tab.

Anything else is not supported: numbered lists and tables merge into one paragraph, an image
renders as `!` followed by a link, and `_underscore italics_` and `####` headings show as plain
text. HTML is escaped, not rendered.

## Images and attribution

- **Mountain photos** come from Wikimedia Commons where possible. Set `photoSource` to the
  Commons file page so the "Photo source & license" link on the mountain page leads to the author
  and licence.
- **Episode material** is not embedded. Profiles link to official episode pages and other
  references in their `## Sources` list instead.
- **Character art** is hotlinked from the official
  [_Yama no Susume Next Summit_ website](https://yamanosusume-ns.com/chara/index.html). The
  homepage, the Characters page, each character page and mountain pages showing climber avatars
  carry the credit and copyright notice (`src/components/CharacterArtCredit.vue`). The header
  avatar is hotlinked from the official series site.
- If a character image fails to load, the portrait falls back to the character's initials.

## Development

Requirements:

- Node.js `^22.22.0`, `^24.11.0`, 26, 28 or 30 (from `engines` in `package.json`; CI uses Node 24)
- npm

Install the locked dependencies, then start the dev server:

```bash
npm ci
npm run dev
```

`npm ci` also runs `quasar prepare` (the `postinstall` script). `npm run dev` serves the app with
hot reload and opens it in a browser.

| Command            | What it does                                                                       |
| ------------------ | ---------------------------------------------------------------------------------- |
| `npm run dev`      | Starts the Quasar dev server.                                                      |
| `npm run lint`     | Runs ESLint on `src`, `scripts` and `tests`.                                       |
| `npm run validate` | Checks every mountain and character profile (below).                               |
| `npm test`         | Runs unit tests in `tests/` using Node's built-in test runner.                     |
| `npm run build`    | Builds the production app into `dist/spa`.                                         |
| `npm run format`   | Runs Prettier with `--write` on the repository's JS, Vue, SCSS, HTML, MD and JSON. |

`npm run validate` runs `scripts/validate-content.mjs`. It parses every profile with the same
code the site uses and checks the front matter format, required fields, the `episodes` pattern,
the character `accent` and `image` formats, that each slug matches its file name, that slugs and
`order` values are unique, and that `src/data/climbs.json` covers every mountain with valid,
non-duplicate character slugs. It exists because profiles are parsed in the browser: a broken
profile still builds successfully, and the deployed site then fails to load.

Profile files (`src/data/**/*.md`) are listed in `.prettierignore`, so `npm run format` leaves
them alone. Prettier would otherwise treat their front matter as YAML and rewrite the strings
with single quotes, which breaks JSON parsing, and change `*italic*` to `_italic_`, which the
renderer does not support.

## CI and deployment

### Workflows

- **CI** (`.github/workflows/ci.yml`) runs on pushes to any branch other than `master` and
  `dependabot/**`, on pull requests and on manual runs. It installs with `npm ci`, then runs
  lint, content validation, unit tests and a build on Node 24. A newer push to the same branch
  cancels the older run.
- **Deploy to GitHub Pages** (`.github/workflows/deploy.yml`) runs on pushes to `master` and on
  manual runs. It runs the same checks and build, so a failing check stops the deploy, then
  uploads `dist/spa` and publishes it. A manual run from another branch is checked but only
  `master` is deployed. Deploys queue: a newer one waits for the current one instead of
  cancelling it.

### GitHub Pages setup

One-time setup:

1. In the repository, open **Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Push to `master`, or run **Deploy to GitHub Pages** from the **Actions** tab.

When the build runs in GitHub Actions for a project page, `quasar.config.js` sets the asset base
path to `/<repository-name>/`. Local builds use `/`.

### Other static hosts

Run `npm ci` and `npm run build`, then publish the contents of `dist/spa` at the root of the
site. The app uses hash routing (`#/mountains/...`), so no rewrite rules are needed.

### Dependency updates

Dependabot (`.github/dependabot.yml`) checks weekly for version updates in two ecosystems:

- **npm** (the root `package.json` and `package-lock.json`): minor and patch updates are grouped
  into one pull request; each major update gets its own pull request.
- **GitHub Actions** (the actions used in `.github/workflows`): all updates are grouped into one
  pull request.

Each ecosystem has at most 5 version-update pull requests open at a time. CI checks each one once,
through its pull request (see [Workflows](#workflows)). Merge a Dependabot pull request only when
CI passes.

## Project structure

```text
.github/
  dependabot.yml         Weekly npm and GitHub Actions update pull requests
  workflows/ci.yml       Lint, validate, test and build on branch pushes and pull requests
  workflows/deploy.yml   Same checks, then deploy master to GitHub Pages
public/                  Favicons and web manifest, copied as-is
scripts/
  validate-content.mjs   Profile checks for npm run validate
src/
  boot/theme.js          Runs initTheme() before app mount
  components/            MountainCard, CompactMountainCard, CharacterCard (listing card),
                         HomeCharacterCard, ClimberChip, CharacterPortrait, CharacterArtCredit,
                         ActionButton, FilterSelect
  composables/
    useMountainFilters.js Reactive archive filters synced to the URL query
    useTheme.js          OS preference tracking, localStorage persistence, and theme toggle
  css/                   Global styles, semantic light/dark CSS tokens, and Quasar variables
  data/
    front-matter.js      Shared front matter parser and required-field check
    climbs.json          Mountain slug -> profiled character slugs relation map
    climbs/              Pure validation/indexing helpers (validate.js) and runtime index.js
    mountains/           One .md profile per mountain, plus parse.js, filters.js and index.js
    characters/          One .md profile per character, plus parse.js and index.js
  layouts/MainLayout.vue Header, navigation and page transitions
  pages/                 Home, mountain archive, mountain page, characters, character page, 404
  router/                Routes and scroll/transition handling
  utils/markdown.js      Markdown renderer for profile bodies
tests/
  filters.test.mjs       Unit tests for mountain filter logic and URL query parsing
quasar.config.js         Build settings: hash routing, GitHub Pages base path
```

For Quasar configuration details, see
[Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-file).
