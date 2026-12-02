# Estado de implementación

Actualizado: 2026-12-02.

## Implementado

- Portada con cinco capturas originales de producción musical convertidas a WebP, transición automática, desenfoque, degradado de contraste y alternativa estática para movimiento reducido. Los fondos se gestionan desde el Portfolio Manager local.
- Portada publicada y revisada visualmente en escritorio y móvil. La [ejecución 46956418579](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46956418579) terminó con éxito; la URL pública y los cinco fondos respondieron HTTP 200.

- Portafolio Astro estático en español con identidad IC, diseño adaptable y navegación móvil. La presentación destaca nombre, perfil, trabajo y música de Ismael.
- Cinco proyectos seleccionados: CyberDefense Coop, Taki Onqoy, Simulador de Avión, MythForge y Gatibara: Time To Hunt. Step GO fue retirado por instrucción posterior y confirmación explícita del usuario.
- Portadas WebP reales para CyberDefense, Simulador, MythForge y Gatibara; dos capturas de Gatibara en galería y video enlazado desde itch.io.
- El laboratorio interactivo fue retirado por petición posterior de Ismael. La animación de la portada y los reproductores de música permanecen activos.
- Sección independiente de música y diseño sonoro con cinco reproductores: SpaceGame, MenuLost, SierraGame, GameV3 y Game (Menu). Los OGG aportados por el usuario se convirtieron a MP3 para la web.
- Portfolio Manager local con edición de proyectos, perfil, enlaces, pistas, archivos, galería y publicación con registro de comandos.
- Astro 7, flujo de GitHub Actions y configuración de la URL raíz de GitHub Pages.
- GitHub Pages configurado en modo `workflow`; commit `4b1e827` enviado a `main`. Ejecución [46944638793](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46944638793) completada con éxito. URL pública <https://yitsstg.github.io/> verificada con HTTP 200 y los cinco proyectos.
- Botón Publicar local probado de extremo a extremo: GitHub Actions [46945652349](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46945652349) terminó con éxito y la página pública respondió HTTP 200.
- Actualización en español y cinco pistas publicada en el commit `e48c1a9`. El botón Publicar ejecutó check, validación de contenido, build, push y [GitHub Actions 46951254404](https://github.com/YitssTG/YitssTG.github.io/actions/runs/46951254404), completado con éxito. Página y cinco MP3 verificados por HTTP 200; endpoints del administrador por HTTP 404.

## Pendiente antes de cerrar

- Completar la revisión visual en navegador si la herramienta de interfaz vuelve a estar disponible. En este turno, Computer Use se detuvo porque no pudo identificar la URL del navegador en Windows; el navegador integrado tampoco alcanzó `localhost`.
- Añadir fotografía profesional, CV y material de Taki Onqoy cuando el usuario los proporcione. Las cinco pistas originales ya están incorporadas.

## Arquitectura

- `src/pages/index.astro`: web pública.
- `src/styles/global.css` y `src/scripts/experience.ts`: estilo e interacciones.
- `src/data/portfolio.json`: fuente de contenido editable.
- `public/media/`: recursos estáticos publicados.
- `tools/admin/`: servidor y panel **solo local**, excluidos del resultado `dist/`.
- `.github/workflows/deploy.yml`: compilación y despliegue automático.

## Seguridad y límites

El administrador escucha solo en `127.0.0.1`, valida origen, sesión local, tipos de archivo y rutas. La vista pública es estática. `.local-backups`, dependencias y archivos temporales están ignorados por Git. El botón de publicación del administrador solo agrega `src/data/portfolio.json` y `public/media/` al commit para evitar incluir otros cambios sin revisión.

Los commits se realizan con una dirección `users.noreply.github.com` para no exponer el correo privado de la configuración local de Git.
