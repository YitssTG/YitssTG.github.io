# Despliegue

## Portada con fondos rotativos

Los cinco fondos optimizados de la portada están en `public/media/hero-fondo-1.webp` a `hero-fondo-5.webp` y sus rutas se guardan en `src/data/portfolio.json`. Se publicaron con éxito; [GitHub Actions 46956418579](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46956418579) terminó correctamente y cada imagen respondió HTTP 200.

## Actualización de contenido

La página pública se presenta en español y publica cinco archivos MP3 en `public/media/`. Los archivos OGG originales entregados por el usuario permanecen fuera del repositorio. El administrador local acepta MP3, WAV y OGG para futuras pistas.

Esta actualización se publicó mediante el commit `e48c1a9` y la [ejecución 46951254404](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46951254404), terminada correctamente. La página y los cinco MP3 respondieron HTTP 200; las rutas del administrador respondieron HTTP 404.

## Repositorio y URL

- Repositorio: <https://github.com/YitssTG/YitssTG.github.io>
- URL esperada: <https://yitsstg.github.io/>
- Rama de trabajo: `main`.

Astro genera el sitio estático en `dist/`. El flujo `.github/workflows/deploy.yml` ejecuta `npm ci`, `npm run check`, `npm run build` y publica `dist/` con `actions/deploy-pages` cuando se hace push a `main`.

## Publicar desde el administrador

1. Abre `Abrir_Administrador.bat`.
2. Guarda los cambios y usa **Generar vista previa**.
3. En **Vista previa y publicación**, pulsa **Publicar cambios**.
4. El registro mostrará la comprobación del remoto y rama, Astro check, validación de contenido, build, staging selectivo, commit, push, inicio de GitHub Actions, estados del workflow y respuesta de la URL pública. El proceso puede tardar unos minutos.

El panel solo permite publicar desde `main` o `master` hacia `YitssTG/YitssTG.github.io`. No usa `--force`. Si hay archivos ajenos ya agregados al índice de Git, detiene el commit para que se revisen aparte.

En esta sesión, los pushes realizados con la credencial disponible no generaron una ejecución por evento `push`, aunque el workflow estaba activo. Por eso el administrador lanza también `workflow_dispatch` después de cada push. Obtiene la credencial de Git Credential Manager en memoria, sin escribirla en el repositorio ni mostrarla en el registro. El disparador `push` permanece configurado para otros entornos.

## Configuración de Pages

GitHub Pages debe usar **GitHub Actions** como fuente de compilación. Si la API o CLI autorizada permite configurarlo, realizar ese paso directamente. Si no, la ruta en GitHub es **Settings → Pages → Build and deployment → Source → GitHub Actions**. Revisa **Actions** para ver el resultado del flujo.

El 2026-12-02 se verificó mediante la API autenticada que el repositorio tenía Pages en modo `legacy`, y se cambió a `workflow` (HTTP 204; lectura posterior confirmó `build_type: workflow`).

El primer despliegue se ejecutó con éxito en [GitHub Actions, run 46944638793](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46944638793) para el commit `4b1e827`. La página pública respondió HTTP 200 con los cinco proyectos. CSS, JavaScript y las imágenes consultadas también respondieron HTTP 200.

El botón local Publicar se probó de extremo a extremo y produjo la ejecución [46945652349](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46945652349), `completed / success`, seguida de HTTP 200 en la página pública.

## Qué se publica

Solo `dist/`: HTML, CSS, JavaScript e imágenes/audio/video/PDF referenciados desde `public/`. `tools/admin/`, su servidor, endpoints, tokens de sesión y copias de seguridad locales no forman parte de `dist/`.
