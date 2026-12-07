# alt-pages-corkboard-template

A personal website that is one cork board. Everything you'd put on a personal site is pinned to it as a kind of paper: a name badge, a polaroid, a typed memo, a Now note, a reading receipt, a contents sheet of your writing, a stapled stack of research, a postcard. Click any paper and it lifts off the board to read. Edited at `/admin` with Sveltia CMS, built with Astro, hosted as a Cloudflare Worker. MIT licensed.

It reads the same `content/` files as the Sidebar template (`alt-pages-minimal-template`), so a site can switch between the two without retyping anything.

## Run it locally

```
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/
npm run preview    # serves dist/ the way Cloudflare will, at http://localhost:8787
npm test           # parser tests, no network
npm run check:fit  # after a build: is any text on the board hidden? (needs Google Chrome)
npm run demo       # the public demo: fuller sample content from demo/content, built in .demo/dist
```

`npm run dev` and `npm run build` first run `scripts/prepare.mjs`, which reads the repository name from git, writes the editor's configuration to `public/admin/config.yml`, and writes the Goodreads profile id to `public/reading/config.json`. None of these are committed.

## Deploy

`wrangler.jsonc` describes the Worker: the built pages as static assets, the reading sync script, a KV namespace, a Durable Object and a 12-hour cron. `npm run deploy` builds and deploys to whichever Cloudflare account wrangler is logged into.

## The board

The board is 1600 × 1000 and scaled to fit the window, so nothing scrolls. The cork hangs on a wall; papers may hang over its edges and overlap a little at their corners, but never over each other's words. On phones it becomes one column of the same papers, without stickers.

Every content type is always the same kind of paper, so the editor never asks about layout:

| Content | On the board |
| --- | --- |
| Name, one-liner, employer, place (`site.json`, `about.json` facts) | A "Hello, my name is" badge |
| Greeting (`site.json`) | Letter stickers along the top |
| Photo (`site.json`) | A polaroid and a photobooth strip |
| About (`about.json`) | A typed memo: paragraphs, then work |
| Now (`now.json`) | One big sticky note, and a calendar with the updated day circled |
| Writing (`content/writing/*.md`) | A contents sheet. A title opens the essay as a sheet over the board; pieces published elsewhere link out |
| Reading links (`reading.json`) | A till receipt. Notes show when it's lifted |
| Books (Goodreads, through the reading sync) | The nightstand card: four books being read. It opens the whole shelf |
| Research (`research.json`) | A stapled stack; your own name in bold |
| Contact and social links (`about.json`, `site.json`) | A "Call me" sticker for email, a sheet of stamps, and a postcard |

A section that is off or empty (Now off, no research, Reading off) is simply not pinned.

Site settings has three board controls: **Wall colour**, **Cork** (natural, warm or dark) and **Accent colour**, which colours the pushpins.

Where each paper sits, the stickers and tapes, and how tall each paper may grow are in `src/board/layout.json`, edited by hand for now. There is no visual editor yet; an earlier prototype had one, and it will come back when it can save to the repository.

## Fitting any content

Papers whose content grows (the memo, Now note, receipt, contents sheet, research stack and postcard) have a height cap in `layout.json` → `caps`. Past it the text fades out with a "+N more · tap to read all" tag, and lifting the paper shows all of it. The name badge's one-liner stops at two lines, a long greeting shrinks and then wraps, and more than four social links become a three-wide sheet of stamps.

The layout is drawn for a full board. With less on it, two things fill the bare cork, and neither changes a board that is already full: a paper with more to show than its cap (usually the contents sheet) grows into the free space above and below it, moving up if it must; and the holes left get an *extra*, a drawn thing with none of your content (a paint chip card, a ticket stub, a pressed leaf, a map of your town, a fortune slip, a doodled sticky note, a pin badge). Each extra has a few spots to try in `layout.json` → `extras` and shows in the first one no paper covers, under the papers. Phones show neither.

`npm run check:fit` proves it. It serves `dist/`, opens the board in Chrome at 1440×900, 1280×720, 1920×1080 and 1024×768, tests every line of text for whether anything covers it or it is off the screen, and exits non-zero if so. `STRESS=1 npm run build` builds the same board with long content everywhere (doubled paragraphs and lists, long titles, a long name, six social links) to run the check against. In a browser, add `?check` to the address to see the same report on the page, with problems outlined in red.

## Search and link previews

Nothing to fill in: the build makes all of it from the content.

- Every essay has its own address, `/writing/<slug>`: the board with that essay open. Titles, descriptions (an essay without a blurb gets the opening of its first paragraph), canonical links, Open Graph tags and structured data come from the content.
- A 1200×630 preview card for the board and each essay under `/og/`, a favicon and an Apple touch icon (`src/lib/cards.ts`).
- `/rss.xml` (full text), `/sitemap.xml` and `/robots.txt`.

The site's address isn't known at build time, so these carry `https://__origin__` and the Worker replaces it with the address the visitor used. Set Advanced → Site address in the editor only if previews show the wrong address.

## Reading sync

`src/worker/` is the site's Worker, unchanged from the Sidebar template. It reads the public Goodreads shelves named in `content/site.json` on a schedule, keeps them in KV, and serves them at `/reading/view.json` with covers under `/reading/covers/`. With no profile set, the sample shelf in `public/reading/view.json` is served. The nightstand card and the shelf that opens from it are drawn in the browser from that JSON, so books change without a rebuild. The shelf uses the style picked in the editor under Reading → Bookshelf style.

## Posts from Medium and Substack

Set a Medium handle or address and a Substack address in the editor (Writing → Elsewhere), and the Worker reads their public RSS feeds (`medium.com/feed/@handle`, `<name>.substack.com/feed`) every 12 hours, keeps the newest posts in KV, and serves them at `/writing/elsewhere.json` (`src/worker/core/posts.js` parses, `posts-store.js` runs a sync, `posts-object.js` is the Durable Object with the alarm; all shared with the Sidebar template). The newest posts join the writing list in the browser, each with a small chip saying where it lives and a link to the post there. A feed that fails keeps its last good posts. Medium shares its 10 newest stories and Substack its 20 newest posts, so older pieces still need an entry under Writing with "Published elsewhere" set; those get the same chip. Posts to leave out are listed under Writing → Elsewhere → Posts to leave out. With nothing set, the sample posts in `public/writing/elsewhere.json` are served, regenerated with `npm run sample:posts`. `GET /writing/elsewhere/status` reports the last run; `POST /writing/elsewhere/sync` asks for one now.

## Signing in without the company

The editor signs in with GitHub, which needs a small server to turn a login code into a token. By default that is the company's sign-in service (Advanced → Sign-in service). Turn on Advanced → **Sign in through this site** and the site's own Worker is that server instead (`src/worker/auth.js`): publish, open `/auth/setup` on your site, and press the button. GitHub creates a private GitHub App on your account through its app manifest flow, sends the app's keys back to your Worker, which keeps them in its KV namespace, and then asks you to install the app on this repository. From then on `/admin` signs in through your own site, and nothing about it depends on anyone else. Only the owner of the repository named in the editor's config can complete setup, and a token is only ever handed to this site's own origin. If sign-in stops working, open `/auth/setup` again and create a new app.

## Layout

| Path | What |
| --- | --- |
| `src/pages/` | `/` (the board), `/writing/<slug>` (the board with an essay open), 404, and the generated `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/favicon.svg`, `/apple-touch-icon.png`, `/og/*.png` |
| `src/layouts/Board.astro` | The page: head, the board, the essay sheet, the shelf dialog |
| `src/board/papers.ts` | One function per kind of paper, returning its HTML |
| `src/board/layout.json` | Positions, stickers and height caps |
| `src/board/board.css` | The board's whole stylesheet |
| `src/board/board.js` | Places papers and stickers, fits the board to the window, caps, lifting, essays, the nightstand, the `?check` report |
| `src/components/Shelf.astro`, `src/scripts/shelf/`, `src/styles/shelf/` | The bookshelf, shared with the Sidebar template |
| `src/lib/` | Content schemas, the loader, accent colours, the preview-card renderer, the stress content |
| `src/worker/` | The reading sync and the address stamping for pages and feeds |
| `public/board/` | The cork (ambientCG Cork002, CC0) and Alt Carbon's stickers |
| `scripts/check-fit.mjs` | The fit check |
| `test/` | Parser and sync tests |

## Not yet

- **Arranging the board yourself.** Positions and stickers live in `layout.json`. A drag-and-drop mode existed in the prototype; it returns once it can commit the result to your repository.
- **Picking your own stickers in the editor.** For now, save a PNG in `public/board/stickers/`, list it in `PICTURES` in `src/board/board.js`, and place it in `layout.json`.

## Credits

Cork texture: [ambientCG](https://ambientcg.com) Cork002, CC0. Stickers: drawn in code, part of this template. Fonts: Geist and EB Garamond (OFL) for text, Caveat (OFL) for handwriting.

## Signing in, the dashboard and updates

- **Editor sign-in.** The editor at `/admin` signs in with GitHub through this site's own Worker (`src/worker/auth.js`), so nothing about signing in depends on the company. The first time, "Sign in with GitHub" opens `/auth/setup`: one click creates a small GitHub App on the owner's account, a second installs it on this repository. "Other sign-in service" under Site settings → Advanced overrides it.
- **Where the site lives.** Once a day the site tells the company dashboard its address, repository and template (`src/worker/hello.js`), so nobody has to copy it from Cloudflare. Nothing about visitors is sent. Empty "Company dashboard" under Site settings → Advanced turns it off.
- **Improvements.** `scripts/update-from-template.mjs` brings in this template's latest changes, leaving `content/`, `public/media/` and `.github/` alone and keeping the site's own Worker name, storage id and package name; run it, then build and test, before committing. It is not run automatically yet: the Deploy button cannot copy a GitHub Actions workflow into a new repository (Cloudflare's GitHub app has no permission for workflow files), so the weekly job will be added after the site is created, from the site's own sign-in app.

## Changing the look

Your own styles go in `content/custom.css`. Every page loads it after the template's styles, and template updates never touch it, so changes there last. `AGENTS.md` lists the colours, fonts and parts you can change, and the rules for coding assistants (Claude Code, Codex, Copilot) working in this repository: above all, that anything outside `content/`, `public/media/` and `.github/` is replaced by the weekly update.
