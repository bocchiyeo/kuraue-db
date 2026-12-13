# KuraueDB (kuraue-db)

Yama no Susume DB for mountains the characters climbed

Mountain profiles document identifiable climbs from anime seasons 1–4. OVA
locations are not included unless an actual climb is depicted. Episode numbers
and links to episode or route references are included with each profile.

Each mountain's metadata and article live together in one Markdown file under
`src/data/mountains/`. Add or update a profile there; its JSON-formatted
front matter supplies the card and quick-fact fields, and the Markdown body
supplies the detail-page article. Peak photos from Wikimedia Commons include
a `photoSource` link to the file page for attribution and license details;
unsourced fallback images are identified as illustrative. The detail page links
to official anime episode material instead of embedding screenshots. The app
loads these files through `src/data/mountains/index.js`, so there is no separate
mountain metadata list.

## Requirements

- Node.js (one of the versions listed in `package.json`)
- npm

## Dependencies

- Runtime: Vue, Vue Router, Quasar, and Quasar Extras
- Development: Quasar's Vite app tooling, ESLint, Prettier, PostCSS, and their
  supporting plugins

## Install and run

Install the locked dependencies:

```bash
npm ci
```

Start the app in development mode:

```bash
npm run dev
```

Other available commands:

```bash
npm run lint
npm run validate
npm run format
npm run build
```

`npm run validate` checks every mountain and character profile: front matter,
required fields, episode references, unique slugs and order values, and that
each slug matches its file name. Profiles are parsed in the browser, so
`npm run build` alone does not catch a broken profile.

## Continuous integration

The **CI** workflow (`.github/workflows/ci.yml`) runs lint, content validation
and a production build on every push to a branch other than `master` and on
every pull request. Pushes to `master` run the same checks in the deploy
workflow before publishing, so a failing check stops the deploy.

## Deploy to GitHub Pages

The production build is a static single-page app in `dist/spa`. The deploy
workflow (`.github/workflows/deploy.yml`) runs lint, content validation and a
build, then deploys the app to GitHub Pages when changes are pushed to `master`.

To enable deployment:

1. In the GitHub repository, open **Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Push or merge a change to `master`, or run the **Deploy to GitHub Pages**
   workflow manually from the **Actions** tab.

The workflow configures the asset base path for this repository's Pages URL.
For other static hosts, use `npm ci` followed by `npm run build`, and publish
the contents of `dist/spa`. Since the app uses hash-based routing, static hosts
do not need additional route-rewrite rules.

For Quasar configuration details, see
[Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).
