# Informe de QA

Fecha: 2026-12-02. El estado final de despliegue se añadirá después del push.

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

## Recursos y seguridad

- Capturas e imágenes oficiales convertidas a WebP sin deformar su proporción; las portadas usan `object-fit: contain`.
- Material de Gatibara enlazado a la ficha de itch.io y video de YouTube de esa ficha.
- El directorio `dist/` se revisará antes del push para confirmar que no contiene el administrador ni archivos privados.
- API de GitHub Pages: cambio de modo `legacy` a `workflow` confirmado por lectura posterior.

## Navegador y diseño adaptable

La revisión visual con capturas no se pudo completar: el navegador integrado no alcanzó `localhost` y Computer Use se detuvo al no poder determinar con seguridad la URL de la ventana de Opera en Windows. Se verificó la respuesta HTTP de la vista previa y la presencia de reglas CSS para móvil y movimiento reducido, pero eso no sustituye una comprobación visual de escritorio y móvil.
