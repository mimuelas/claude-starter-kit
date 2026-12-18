# Cómo hacer un front bonito y fácil de usar a la primera

Lo que más se repite en los fronts que salen mal: la navegación se diseña cuando las pantallas ya existen, el botón atrás falla, las barras fijas tapan contenido, los botones quedan por debajo de 44 px y las pantallas de carga, vacío y error se resuelven cada vez de una forma. Esta guía es la lista para no caer en eso.

## Antes de pintar nada
- Asegúrate de que puedes ver cada pantalla con datos de verdad: datos de prueba, modo demo o un usuario de prueba. Si una pantalla no se puede ver, tampoco se puede revisar.
- Haz el mapa de la app: qué pantallas hay, desde dónde se llega a cada una y qué va en el menú principal. El menú aparece en todas las pantallas.
- Decide qué cosas van en la dirección (URL): la pestaña, los filtros y la sección. Así se puede recargar y compartir sin perder el sitio.
- Prepara una sola versión de estas piezas y úsala en todas partes: cargando, vacío, error y sin conexión, el formato de números y fechas, la gráfica base y los botones.
- Pregunta todo de una vez: tema claro, oscuro o los dos; tono; en qué dispositivo se usa; qué pantallas importan más; y qué molesta hoy.

## Elegir el aspecto
- Busca 10-15 webs buenas de referencia, de tu sector y de fuera de él, y apunta qué tomas de cada una y qué no quieres copiar.
- Prepara 3 o 4 direcciones muy distintas sobre las pantallas reales y con datos reales, no con texto de relleno.
- Quien decide elige viendo las muestras, no leyendo una descripción. Si no está, se espera a su elección.
- Busca una identidad propia que salga del mundo de la app. Si parece una plantilla, hay que repetirla.
- Si algo de la app llama la atención y gusta, no lo quites al cambiar otra cosa.

## Jerarquía
- Lo que más importa va lo más grande. Usa tres niveles de título, con una escala clara.
- Cada color significa una sola cosa.
- Una página no debería pasar de 3 o 4 pantallas de alto. Si pasa, pártela en pestañas.
- Muestra el contenido antes que los controles: en el móvil, como mucho una fila de filtros arriba.
- Pon los totales además del desglose, y que el estado de cada cosa se entienda de un vistazo.
- Que no haya duplicados entre pantallas ni texto que sobre.

## Navegación
- El botón atrás vuelve al paso anterior, en el mismo punto de la página. Nunca al inicio ni en bucle.
- La sección en la que estás se ve marcada.
- Todo lo que nombra algo (una persona, una fila, una cifra) lleva a su detalle, y se nota que se puede pulsar.
- En el móvil, el menú entero se ve, o hay una pista clara de que hay más opciones.
- Cada pantalla tiene una salida, también la de error (404).

## Estados
- Mientras carga, muestra un esqueleto o una animación. Nunca pintes a medias para rellenar después.
- Si no hay datos, di qué hacer. Si falla algo, di qué pasó y ofrece «Reintentar».
- Si el servidor no responde, la pantalla no se queda en «Cargando…» para siempre.
- Los datos que cambian se ponen al día solos, sin perder la posición en la página ni lo que estaba abierto.
- Ningún texto promete algo que la app no hace.

## Móvil y escritorio
- Nada se sale de la pantalla por los lados. Las tablas se convierten en tarjetas o tienen una pista para deslizar.
- Las barras fijas y el teclado no tapan contenido. Deja margen abajo y respeta la zona segura del móvil.
- Los botones y los toques miden al menos 44 px desde el primer día.
- Si la app también se usa en ordenador, aprovecha el ancho: no dejes una columna estrecha en medio.

## Movimiento y tema
- Una entrada con presencia por pantalla, que vaya montando lo importante. Solo la primera vez, no al refrescar.
- Si la persona tiene activado reducir el movimiento, no se mueve nada.
- Modo claro y oscuro con un botón que recuerda la elección.

## Calidad mínima (medida, no a ojo)
- Ningún error en la consola y ningún archivo que falle al cargar.
- Contraste de al menos 4,5 en el texto. El foco del teclado se ve.
- Revisa cada pantalla en 1440 px y en 390 px, en claro y en oscuro.
- Mira las capturas una a una: que el código diga que algo está no basta.
- Prueba cada clic: filtros, pestañas, atrás y adelante, un enlace directo, un enlace con datos erróneos, cargando, vacío y error.
- Pide una revisión a alguien que no haya visto el trabajo.

## Antes de publicar
- Quien decide ve capturas reales de escritorio y móvil, o la versión de prueba abierta.
- Apunta en el repositorio la dirección elegida, los colores y fuentes, el dispositivo y cómo probar en local, para que el siguiente cambio siga el mismo sistema.
