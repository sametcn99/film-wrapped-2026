# Rewind · Film Wrapped 2026

A personal, bilingual year in cinema for @sametc001. The 16 scenes include a cover, 2 minutes 40 seconds of playback and an end card. The gallery, credits, charts, world map, quiz and poster export are interactive.

## Create your own

Choose **Create your own** in the footer, copy the prompt and paste it into a coding agent that can read GitHub. The [Film Wrapped skill](skills/film-wrapped/SKILL.md) asks for the year and your Letterboxd export or another viewing history. The agent designs a new experience from your diary without using this site as a template. The recap defaults to English. If the agent already knows you have another native language, it includes that language alongside English. You can also request specific languages. The footer only copies text. The app never receives your diary.

You can also open [the skill directory](skills/film-wrapped/) in a local checkout. The optional diary helper uses Python 3.10+ and the standard library. Keep your input file and any generated staging file outside this repository.

## Run locally

Use Bun for dependencies and scripts. The project was tested with Bun 1.5.0.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the loopback URL printed by Vite. Run `bun run portable` to produce a self-contained React app in `portable/index.html`. Open that file directly in a browser with no server or internet connection. The source links to Letterboxd and IMDb require connectivity when opened.

| Command | Purpose |
| --- | --- |
| `bun run build` | Type-check and generate the regular Vite build in `dist/` |
| `bun run preview` | Serve the regular build on the loopback interface |
| `bun test` | Check statistics, localization, metadata and poster coverage |
| `bun run test:ui` | Build the portable app and test it offline using Playwright and a local Chrome or Chromium installation |
| `python3 -B -m unittest discover -s tests -p 'test_*.py'` | Test the skill’s diary helper with synthetic exports |
| `bun run format` | Format the TypeScript, CSS and tests with Prettier |

The browser tests use Node.js and Playwright Core. Set `CHROME_PATH` when Chrome is installed outside a common Linux location. The audio tests use temporary browser profiles to test both autoplay outcomes and measure the Web Audio signal.

## Publish to GitHub Pages

In the GitHub repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). If the first push happened before that setting was enabled, open **Actions → Publish Rewind to GitHub Pages → Run workflow** and select `main`.

On every push to `main`, [the Pages workflow](.github/workflows/pages.yml) installs the locked dependencies with Bun, runs the tests, type-checks and builds the app. A successful build publishes only `dist/`. The deployment summary links to the live site. The published app contains the selected film history, ratings and posters. Review that data before publishing.

## Watch and explore

- Press Play to start. Use Space to pause or resume, the arrow keys to change scene, M to toggle music and F for fullscreen when supported. On a phone, swipe horizontally.
- Select the globe to choose Türkçe, English or automatic detection. Automatic mode uses the first supported browser language and defaults to English. A manual choice is stored locally when browser storage is available.
- The original Web Audio score tries to start on load. A browser that blocks autoplay can start it on the first tap, click or key press. Music can be muted independently. Switching tabs suspends playback.
- Use Chapters to open any scene, the film diary or the quiz. Select a bar, country, person or poster for details. Open panels pause the story clock.
- Open **Last 13 nights** from Chapters or append `#december` to the launch URL. Each night from December 19 through 31, 2026 has its own watchlist pick. The local calendar date highlights tonight’s poster and selects the default ticket. Outside those dates, the first ticket opens by default. Use posters, date buttons or arrow keys to browse all 13. These recommendations live in `src/picks.json` and stay separate from the diary and viewing statistics.
- Download the 1080 × 1620 PNG on the last scene. It contains the ten five-star titles and a few personal statistics. Review the image before sharing.

## Snapshot and scope

The diary covers January 11 through December 18, 2026. It uses 89 matched viewing dates in the Letterboxd export, 87 recorded ratings and 72 distinct calendar days. One orphan entry, *Saving İlker Canikligil* on January 21, has no identifier and is listed in the diary notes only. The catalog lengths total 10,258 minutes. These are estimates of viewing time, including shorts, miniseries and stand-up. Likes and profile favorites reflect the export date.

The snapshot lives in `src/diary.json`. A title can have several genres, directors and production countries. The app combines Thriller and Horror into a single genre across the charts, diary filters and details. A title with both tags counts once. The original tags remain in the snapshot. The cast ranking uses up to three credited performers per title. Two unrated entries are excluded from rating averages. The app uses the supplied viewing dates, including for rewatches. It does not infer viewings from rating dates.

This is an authored 2026 edition. Some stories, quiz answers, artwork and tests refer to specific titles in the ordered diary. Review them together if changing the dataset.

## Materials and privacy

- The local repository contains the selected diary records, bilingual descriptions and poster files. The complete account export is excluded. There is no analytics, login, tracking or upload endpoint.
- The interface uses DM Sans and Anton from Fontsource, Lucide icons, D3 Geo and World Atlas. The audio is synthesized entirely in the browser.
- Film metadata and poster references use Letterboxd, IMDb, [TMDB](https://www.themoviedb.org/), the [TMDB movie dataset](https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies) and MetaHub. See `poster-sources.tsv` for each image URL. Film artwork belongs to the respective rights holders. This independent project is not endorsed or certified by TMDB.
- Treat the portable file as private. It includes the viewing history and images needed for offline use.
