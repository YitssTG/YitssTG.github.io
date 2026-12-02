# Ismael Carrasco — Portafolio

Portafolio en español de Ismael Santiago Carrasco Huamán, construido con Astro. Incluye cinco proyectos, una biografía personal, cinco piezas musicales reproducibles y una portada con fondos rotativos de su trabajo de producción musical. El sitio público y el administrador local son aplicaciones separadas.

Sitio público: <https://yitsstg.github.io/>

## Desarrollo local

```bash
npm ci
npm run dev
```

`npm run check` valida Astro/TypeScript. `npm run build` genera el sitio estático en `dist/`.

## Administrador local (Windows)

Haz doble clic en `Abrir_Administrador.bat` o ejecuta `npm run admin`, y abre `http://127.0.0.1:4177/`. El administrador funciona únicamente en este equipo. Edita `src/data/portfolio.json`, permite subir imágenes, audios MP3/WAV/OGG, videos y PDF a `public/media/`, y convierte las imágenes compatibles a WebP. Las pantallas de vista previa y publicación muestran el resultado real de cada operación.

El código del administrador está en el repositorio para uso local, pero **no** se incluye en el despliegue estático `dist/`. Cada guardado crea una copia local en `.local-backups/`.

## GitHub Pages

El flujo `.github/workflows/deploy.yml` compila y publica al recibir cambios en `main` o `master`. GitHub Pages ya está configurado para usar GitHub Actions. El sitio Astro apunta a `https://yitsstg.github.io/`.

La guía de contenido y medios está en [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md). Las instrucciones de despliegue y resultados de pruebas están en `docs/`.
