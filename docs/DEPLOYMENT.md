# Despliegue

## Repositorio y URL

- Repositorio: <https://github.com/YitssTG/YitssTG.github.io>
- URL esperada: <https://yitsstg.github.io/>
- Rama de trabajo: `main`.

Astro genera el sitio estático en `dist/`. El flujo `.github/workflows/deploy.yml` ejecuta `npm ci`, `npm run check`, `npm run build` y publica `dist/` con `actions/deploy-pages` cuando se hace push a `main`.

## Publicar desde el administrador

1. Abre `Abrir_Administrador.bat`.
2. Guarda los cambios y usa **Generar vista previa**.
3. En **Vista previa y publicación**, pulsa **Publicar cambios**.
4. El registro mostrará la comprobación del remoto y rama, Astro check, build, staging selectivo, commit y push. El éxito del push inicia GitHub Actions; el despliegue puede tardar unos minutos.

El panel solo permite publicar desde `main` o `master` hacia `YitssTG/YitssTG.github.io`. No usa `--force`. Si hay archivos ajenos ya agregados al índice de Git, detiene el commit para que se revisen aparte.

## Configuración de Pages

GitHub Pages debe usar **GitHub Actions** como fuente de compilación. Si la API o CLI autorizada permite configurarlo, realizar ese paso directamente. Si no, la ruta en GitHub es **Settings → Pages → Build and deployment → Source → GitHub Actions**. Revisa **Actions** para ver el resultado del flujo.

El 2026-12-02 se verificó mediante la API autenticada que el repositorio tenía Pages en modo `legacy`, y se cambió a `workflow` (HTTP 204; lectura posterior confirmó `build_type: workflow`).

El primer despliegue se ejecutó con éxito en [GitHub Actions, run 46944638793](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46944638793) para el commit `4b1e827`. La página pública respondió HTTP 200 con los cinco proyectos. CSS, JavaScript y las imágenes consultadas también respondieron HTTP 200.

## Qué se publica

Solo `dist/`: HTML, CSS, JavaScript e imágenes/audio/video/PDF referenciados desde `public/`. `tools/admin/`, su servidor, endpoints, tokens de sesión y copias de seguridad locales no forman parte de `dist/`.
