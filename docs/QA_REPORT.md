# Informe de QA

## Fondos rotativos de portada — 2026-12-02

- `npm run check`: 0 errores y 0 advertencias.
- `npm run test:content`: cinco fondos y once medios anteriores presentes; dieciséis archivos locales verificados.
- `npm run test:admin`: doce comprobaciones aprobadas, incluida la conservación del orden de fondos tras guardar y restaurar.
- Los cinco PNG se convirtieron a WebP y suman aproximadamente 477 KB; los originales en Descargas no fueron modificados.
- El navegador integrado no pudo abrir `localhost:4321` (`ERR_CONNECTION_TIMED_OUT`), así que la revisión visual se hizo sobre la página pública. La primera captura de escritorio reveló demasiado oscurecimiento; se corrigieron luminosidad, desenfoque y degradado. La captura posterior mostró las imágenes reconocibles y el texto legible; en móvil a 390 × 844 px, título, navegación y botones quedaron legibles.
- En el navegador, las cinco imágenes cargaron y la clase activa avanzó automáticamente. La página pública respondió HTTP 200 y cada WebP respondió HTTP 200 con `image/webp`.
- GitHub Actions: [ejecución 46956418579](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46956418579), `completed/success`, con el ajuste visual final.

## Retiro del laboratorio — 2026-12-02

- `npm run check`: 0 errores, 0 advertencias y 0 sugerencias.
- `npm run build`: correcto; una página estática generada.
- `npm run test:content`: cinco proyectos y cinco pistas reproducibles verificados.
- `npm run test:admin`: 11 comprobaciones aprobadas, incluida la vista previa local.
- HTML compilado: no contiene el laboratorio, su enlace de navegación ni el secuenciador; conserva Sobre mí, Proyectos, Música, Contacto y las cinco pistas.
- Código de cliente: eliminados los controladores de vuelo, enjambre y secuenciador; permanecen la animación de portada y la gestión de reproducción de pistas.

## Actualización del 2026-12-02: versión en español y música

- `npm run check`: 0 errores, 0 advertencias y 0 sugerencias.
- `npm run build`: correcto; una página estática generada.
- `npm run test:content`: cinco proyectos, cinco pistas MP3 reproducibles y once medios locales presentes; firmas MP3 y WebP válidas.
- `npm run test:admin`: once comprobaciones correctas, incluida subida OGG, validación de archivos falsos, guardado, restauración, vista previa y aislamiento del administrador.
- `npm audit --omit=dev --audit-level=high`: cero vulnerabilidades. La primera consulta dentro del entorno restringido no pudo resolver npm; la consulta autorizada posterior terminó correctamente.
- Comprobación estática: `lang="es"`, navegación y controles públicos en español; los audios usan `preload="none"` y un solo reproductor activo a la vez.
- HTML compilado: se verificaron los cinco nombres de pistas, cinco controles `<audio>`, los proyectos definitivos y la ausencia de código del administrador y del selector de idioma antiguo.
- Decodificación completa con FFmpeg de los cinco MP3: correcta.
- Revisión visual: Edge en modo sin interfaz no produjo capturas en este entorno; la inspección visual de escritorio y móvil sigue pendiente. Esto limita la verificación estética, aunque las reglas adaptables y la compilación pasaron.
- Despliegue: commit `e48c1a9` enviado a `main`; [GitHub Actions 46951254404](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46951254404) terminó `completed/success`.
- Sitio público: HTTP 200, `lang="es"` y cinco reproductores. Los cinco MP3 respondieron HTTP 200 con tipo `audio/mp3` y tamaño esperado. `/admin.js` y `/api/content` respondieron HTTP 404.

Fecha: 2026-12-02. Commit publicado inicialmente: `4b1e827`.

## Compilación y tipos

- `npm run check`: 0 errores, 0 advertencias, 0 sugerencias (Astro 7).
- `npm run build`: correcto, 1 página estática generada en `dist/`.
- `node --check` en `tools/admin/server.mjs` y `tools/admin/admin.js`: correcto.

## Dependencias

- La instalación inicial de Astro 5 mostró cinco avisos de seguridad.
- Astro se actualizó a 7.4.14 y `npm audit --omit=dev` reportó **0 vulnerabilidades**.

## Portfolio Manager

- GET `/`: HTTP 200, token de sesión local presente.
- GET `/api/content`: cinco proyectos.
- PUT `/api/content` con token: HTTP 200 y cinco proyectos conservados.
- Subida de un archivo falso declarado como PNG: HTTP 400.
- GET `/preview/`: HTTP 200 e incluye CyberDefense Coop.
- POST `/api/preview`: pasos `check`, `build`, `preview`, `complete`, todos finalizados con éxito.
- `npm run test:admin`: 10 comprobaciones automatizadas, incluyendo autenticación, origen, archivo falso, subida válida, edición, restauración, vista previa y aislamiento del bundle público.
- `npm run test:content`: cinco proyectos, seis medios locales, descripciones bilingües y enlaces verificados.
- POST `/api/publish` con el repositorio ya conectado: `remote`, `branch`, `check`, `content`, `build`, `stage`, `commit` (sin cambios), `push`, `github-pages` y `complete`, sin errores. La ejecución [46945652349](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46945652349) pasó por cola, ejecución y `completed/success`; la URL pública respondió HTTP 200.

## Recursos y seguridad

- Capturas e imágenes oficiales convertidas a WebP sin deformar su proporción; las portadas usan `object-fit: contain`.
- Material de Gatibara enlazado a la ficha de itch.io y video de YouTube de esa ficha.
- `dist/` contiene 11 archivos: sitio, estilos, script, metadatos e imágenes. No contiene el administrador, endpoints, copias locales ni archivos de prueba.
- API de GitHub Pages: cambio de modo `legacy` a `workflow` confirmado por lectura posterior.

## Despliegue público

- GitHub Actions [run 46944638793](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46944638793): `completed / success` para `4b1e827`.
- <https://yitsstg.github.io/>: HTTP 200, HTML contiene los cinco proyectos y no contiene el Portfolio Manager.
- CSS y JavaScript compilados: ambos HTTP 200.
- Portadas de CyberDefense, MythForge y Gatibara: HTTP 200, `image/webp`.
- `/admin.js` y `/api/content` en la URL pública: HTTP 404.

## Navegador y diseño adaptable

La revisión visual con capturas no se pudo completar: el navegador integrado no alcanzó `localhost` y Computer Use se detuvo al no poder determinar con seguridad la URL de la ventana de Opera en Windows. Se verificó la respuesta HTTP de la vista previa y la presencia de reglas CSS para móvil y movimiento reducido, pero eso no sustituye una comprobación visual de escritorio y móvil.
