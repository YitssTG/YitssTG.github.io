# Registro de cambios

## 2026-12-02 — Portada con capturas musicales

- Incorporadas las cinco capturas `FONDO1.png` a `FONDO5.png` proporcionadas por Ismael como fondos de portada, optimizadas a WebP sin modificar los originales.
- Añadida transición automática cada 6,5 segundos, desenfoque y degradado oscuro para mantener legible el título; con movimiento reducido se muestra una imagen estática.
- Añadida gestión de fondos de portada al Portfolio Manager local: subir, retirar y reordenar imágenes.

## 2026-12-02 — Página más concisa

- Eliminado el laboratorio interactivo a petición de Ismael: simulación de vuelo, enjambre y secuenciador.
- Retirados sus enlaces de navegación y su código JavaScript; se conservaron la animación de portada y las cinco pistas musicales.
- Renumerado Contacto como sección 04.

## 2026-12-02 — Presentación personal y música original

- Reescrita la página pública en español, con biografía más visible y texto más breve. Se eliminaron las secciones genéricas y el selector de idioma público.
- Incorporadas cinco piezas de audio proporcionadas por Ismael. Los originales OGG se conservaron fuera del repositorio y se generaron copias MP3 para reproducción web.
- Añadidos reproductores accesibles con carga diferida, reproducción de una pista a la vez y estado en español.
- Adaptado el Portfolio Manager para aceptar también archivos OGG y traducidos sus campos visibles.
- Actualizados los metadatos sociales y las pruebas de contenido y subida de audio.

## 2026-12-02 — Portfolio V2

- Creado el proyecto Astro desde una carpeta que contenía únicamente `.git`.
- Diseñada una experiencia editorial oscura con identidad IC, arte generativo de canvas y diseño adaptable.
- Incorporados los proyectos definitivos, material real de itch.io y capturas aportadas por el usuario. Gatibara reemplaza Step GO por decisión confirmada.
- Añadido soporte de contenido en español e inglés y navegación con cambio de idioma.
- Añadidos simulador de vuelo, enjambre y secuenciador de audio originales para el laboratorio.
- Creado Portfolio Manager local con guardado de JSON, carga de medios, conversión WebP, vista previa y publicación.
- Añadidos GitHub Actions, README y documentación operativa.
- Actualizado Astro a 7.4.14 tras una auditoría que detectó vulnerabilidades en la versión inicial; la nueva instalación reportó cero vulnerabilidades.
- Configurado GitHub Pages con GitHub Actions mediante la API oficial, enviado el proyecto a `main` y verificada la publicación pública en <https://yitsstg.github.io/>.
- El botón Publicar del Portfolio Manager ahora inicia explícitamente GitHub Actions tras el push, espera el resultado del workflow y verifica HTTP 200 en la URL pública. La prueba integral terminó correctamente.
