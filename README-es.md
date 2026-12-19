# Todo Float Ball · dsh-todo-float-ball

**Mantén visible el avance de las tareas de DeepSeek Harness: una bola flotante arrastrable, una pestaña nativa «Todo» en la barra lateral derecha y una cápsula compacta.**

[Documentación completa en inglés](README-en.md) · [中文](README.md)

## Novedades de v1.3.16

- **Corregido el seguimiento del idioma del sistema.** El cliente ahora declara el servicio `locale`; tras cerrar DSH por completo y volver a abrirlo, la interfaz sigue el idioma del sistema.

- **8 idiomas según el sistema:** chino, inglés, ruso, japonés, español, francés, alemán y portugués; toda la interfaz visible se localiza automáticamente.
- **Las herramientas de búsqueda ya no se bloquean en casos límite.** Las herramientas de solo lectura de búsqueda y clima siempre pasan. Tras 3 rechazos consecutivos en un turno, una válvula de escape permite continuar y reinicia el contador, sin perder la disciplina de escribir primero el plan de tareas.
- **Estados más legibles:** pendiente usa un anillo hueco gris neutro, en curso conserva su anillo animado y completado conserva ✓. Los elementos abandonados de planes anteriores se archivan aparte con un círculo rojo tachado. La lista activa muestra hasta 10 elementos; el excedente pasa al historial.
- **Copiar al cuadro de chat:** el botón de copiar inserta el texto completo de la fila en la posición del cursor sin enviarlo. Si no hay un cuadro disponible, usa el portapapeles.

## Vistas y funciones

- **Bola flotante:** anillo de porcentaje, `hechos / total` y nombre de la tarea en curso; se arrastra, recuerda la posición y aísla sus estilos con Shadow DOM.
- **Cápsula:** clic derecho sobre la bola para alternar entre ambas y recordar la preferencia; clic para desplegar el panel completo.
- **Pestaña nativa de la barra lateral derecha:** sigue el tema claro/oscuro del sistema y no tapa la conversación por defecto.
- **Panel de tareas:** renombrar en línea, copiar una fila completa al cursor, ocultar o restaurar solo en la vista de esa sesión, historial de completados y abandonados por separado, hasta 10 elementos activos.
- **Varias sesiones fijadas:** compara su avance en paralelo; diseños vertical u horizontal; renombra o desfija cada una.
- **130 recursos de piel:** opciones nativas e integradas, 128 adicionales bajo demanda, sincronización o selección independiente y color de texto forzado.
- **Actualizaciones manuales:** consulta desde el panel; si hay versión nueva, instálala y **cierra por completo DSH y vuelve a abrirlo** para aplicar cambios del host o dependencias. La recarga en caliente sirve para cambios de UI del cliente.

## Atajos y capturas de pantalla

- Clic izquierdo en la bola: abrir o cerrar el panel. Clic derecho: alternar bola/cápsula. Arrastrar: moverla.
- `Enter` confirma y `Esc` cancela el campo de cambio de nombre.
- **No hay atajos de teclado globales, ni combinaciones, ni doble clic, ni gestos registrados por el plugin.**
- **Este plugin no incluye captura de pantalla, grabación de pantalla ni atajo de captura.** Las imágenes y el GIF se hicieron con herramientas externas; la barra de herramientas y el marco azul que aparecen en la captura superpuesta pertenecen a esa herramienta externa, no al plugin. Configura el atajo en tu sistema o herramienta de captura preferida.

## Instalación, compatibilidad y privacidad

- Instálalo desde el mercado de plugins de DSH o desde el gestor del host (`plugin_manager` / `install_bundle`); no edites manualmente el perfil de escritorio.
- Versión actual **1.3.16**, probada en **DSH Desktop 0.3.0-rc.4**; rango declarado `engines.dsh >=0.2.3-0 || >=0.3.0-0`.
- **Cero telemetría:** no envía estadísticas ni contenido de tareas. Solo consulta un espejo de npm cuando pulsas manualmente la comprobación de actualizaciones.
- Licencia [MIT](LICENSE). Consulta la [documentación completa en inglés](README-en.md) para el funcionamiento detallado.
