# Ismael Carrasco — Portfolio

Interactive, static Astro portfolio for Ismael Santiago Carrasco Huamán. The public website and the local Portfolio Manager are separate applications.

Public site: <https://yitsstg.github.io/>

## Local development

```bash
npm ci
npm run dev
```

`npm run check` validates Astro/TypeScript. `npm run build` creates the static site in `dist/`.

## Portfolio Manager (Windows)

Double-click `Abrir_Administrador.bat`, or run `npm run admin`, then open `http://127.0.0.1:4177/`. The manager runs only on loopback. It edits `src/data/portfolio.json`, accepts images, audio, video and PDF uploads into `public/media/`, and converts supported images to WebP in the browser. Its preview and publish panels show the actual result of each command.

The manager's code is tracked for use on this computer, but is **not** included in the static `dist/` deployment. A local backup is created in `.local-backups/` on each save.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys on pushes to `main` or `master`. Select **Settings → Pages → Build and deployment → GitHub Actions** if the repository has not enabled it yet. The Astro site is configured for `https://yitsstg.github.io/`.

Content and media are described in [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md). Deployment instructions and QA results are in `docs/`.
