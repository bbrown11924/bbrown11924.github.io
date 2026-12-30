# Updating this site

This is a static site (Next.js, exported to plain HTML/CSS/JS — see
[README.md](README.md) for the tech overview). Most day-to-day updates don't
touch any page code — you edit a file in `content/` or `data/` and the
relevant page picks it up automatically.

There are three kinds of content, matched to three kinds of files:

## 1. Lists of structured items → JSON in `data/`

Use this for things that are basically a table: publications, talks. Each
entry is one object in a JSON array.

- [`data/publications.json`](data/publications.json) — add a new paper by
  copying an existing entry and editing the fields (`title`, `authors`,
  `venue`, `year`, `doi`, `url_pdf`, `tags`, `abstract`, `bibtex`, ...).
  For news coverage, add an optional `press` list, e.g.
  `"press": [{ "label": "News from Brown", "url": "https://..." }]` — each
  one shows as a "Press: ..." link next to DOI and PDF.
  Backup copies of the paper PDFs live in [`papers/`](papers/), named
  `<year>-<journal>-<article id>.pdf`. The site doesn't link to them; `url_pdf`
  still points at the publisher or lab copy. This repo is public, so check a
  paper's license before adding its PDF.
- [`data/talks.json`](data/talks.json) — same idea for talks/posters
  (`title`, `type`, `event`, `location`, `date` as `YYYY`, `YYYY-MM`, or
  `YYYY-MM-DD` — whatever precision you actually know, `slides_url`,
  `video_url`).
- [`data/nps-units.json`](data/nps-units.json) — the National Parks &amp;
  Sites tracker (under the "Personal" nav menu), covering the full NPS
  system: National Parks, Historic Sites, Monuments, Battlefields,
  Recreation Areas, Seashores/Lakeshores, and trails/rivers/misc. Set
  `"visited": true` on a unit (and add `"dateVisited"`: `"YYYY-MM-DD"`) to
  mark it visited — it updates its section's count and, if it has
  coordinates, colors its map pin in. Each entry has:
  - `name`, `category` (one of the 7 section names — must match one in
    `CATEGORY_ORDER` in `app/parks/page.tsx` to appear), `type` (a more
    specific label, e.g. "National Historic Site"), `state`, `region`.
    The page's "Sort by" menu groups by `category`, `region` or `state`; for
    more than one state or region, separate them with a comma and a space
    ("Maryland, Virginia") and the unit is listed under each.
  - `lat`/`lon` — **optional**. Only units with both show a pin on the map;
    every unit shows in its category's list below regardless. To add a pin,
    look up the coordinates on the unit's NPS.gov page or Wikipedia.
  Seeded from the official 63 National Parks plus the ~360 other NPS units
  (from a National Park Travelers Club checklist) with their categories and
  states — most don't have coordinates yet, so they list-only until you (or
  I) add some.

- [`data/games.json`](data/games.json) — the Game Library (under "Personal").
  Each entry is `{ "title", "console", "cover" }`. `console` must be one of
  the ids in [`lib/consoles.ts`](lib/consoles.ts) (`nes`, `gba`, `ds`, `wii`,
  `wiiu`, `switch`, `pc`, `browser`) — that file also controls the section
  order and labels. Each console row shows its official logo from
  `public/consoles/<id>.svg`; PC and Browser Games use line-art sketches in
  [`components/games/ConsoleIcons.tsx`](components/games/ConsoleIcons.tsx)
  instead. Adding a new console means adding it to `lib/consoles.ts` and
  dropping its logo SVG into `public/consoles/`.
  `cover` is a path under `public/games/<console>/` — drop the image file
  there first (roughly 300-500px on the long side is plenty; a full-size
  scan just makes the page slower to load), then point `cover` at it.

Just keep it valid JSON (matching commas, quotes). If a page shows nothing or
errors after an edit, that's almost always a stray/missing comma.

## 2. One-off prose pages → Markdown in `content/pages/`

Use this for pages that are mostly text: Home, CV, Contact. Each file has a
`---`-fenced frontmatter block for structured fields, followed by Markdown
body text.

- [`content/pages/home.md`](content/pages/home.md) — headline, subtitle, and
  the two homepage buttons, plus a short bio.
- [`content/pages/cv.md`](content/pages/cv.md) — the whole CV as Markdown
  (headings, bullet lists, and tables all work).
- [`content/pages/contact.md`](content/pages/contact.md) — the blurb above
  your contact links.

The downloadable CV PDF is separate from `cv.md`. Its LaTeX source is in
[`cv/`](cv/): papers, talks and patents are in `cv/publications.bib`, and
education and awards are in `cv/main.tex`. After editing, rebuild it and
replace the PDF the site serves:

```bash
cd cv
latexmk -pdf -outdir=build main.tex
cp build/main.pdf ../public/Benjamin_J_Brown_CV.pdf
```

When you add a paper to `data/publications.json`, add it to
`cv/publications.bib` too.

## 3. Collections of similar pages → Markdown files in `content/<name>/`

Use this when you have several similar items that each deserve their own
page — right now that's instruments, in `content/instruments/`. Each `.md`
file there becomes one card on `/instruments` *and* its own detail page at
`/instruments/<filename>`.

To add an instrument: copy
[`content/instruments/cryogenic-magnetometer.md`](content/instruments/cryogenic-magnetometer.md)
to a new filename, edit the frontmatter (`title`, `summary`, `tags`, `order`)
and the body. To remove one, delete the file. This is a good pattern to reuse
later for e.g. "Projects" or "Courses" — see below.

## Global settings: name, nav bar, contact links

[`site.config.ts`](site.config.ts) is the one place your name, tagline, nav
bar entries, and social/contact links live. Changing it updates the nav bar,
page titles, footer, and Contact page everywhere at once.

The nav bar is a row of dropdowns, one per entry in `site.navGroups` — each
`{ label, items }` group becomes a "Label ▾" menu. Add a page to an existing
group with another `{ href, label }` in its `items`, or start a whole new
group (e.g. "Projects") by adding another entry to `navGroups`.

## Adding a brand-new, differently-shaped page

Because this is Next.js's file-based routing, a new page is just a new
folder:

1. Create `app/<route>/page.tsx` (copy the simplest existing one, e.g.
   [`app/contact/page.tsx`](app/contact/page.tsx), as a starting point).
2. Build whatever that page needs — it can be completely different from
   every other page (a photo gallery, an embedded map, a custom layout —
   nothing about the framework forces pages to look alike).
3. If it should appear in the nav bar, add `{ href: "/<route>", label: "..." }`
   to `site.config.ts`.
4. If it's a *collection* of similar sub-pages (like Instruments), use
   `getCollection("<name>")` from [`lib/content.ts`](lib/content.ts) with a
   new `content/<name>/` folder, and add a matching
   `app/<route>/[slug]/page.tsx` (copy
   [`app/instruments/[slug]/page.tsx`](app/instruments/%5Bslug%5D/page.tsx)).

## The Research page's interactive figures

Like the home page's vortex field, `/research` (`app/research/page.tsx`) is
code, not content — each figure is its own component under
`components/research/`. The first one, `MtjSensorDemo.tsx`, models a real
(if simplified) macrospin response rather than just rotating an arrow
cosmetically — the actual physics is in `lib/mtj.ts` if you want to retune
the resistance values or check the derivation.

To add another interactive figure: build a new component under
`components/research/`, then add an `<article>` block for it in
`app/research/page.tsx` alongside the MTJ one.

## Running and shipping it

```bash
npm run dev      # local dev server at http://localhost:3000, hot-reloads on save
npm run build    # type-checks + produces the static site in out/
```

Publishing is automatic: every push to `master` rebuilds the site and
deploys it to GitHub Pages (see `.github/workflows/deploy.yml`).
