# Cómo sacarle partido a Claude

La idea de fondo: no uses Claude como un buscador al que preguntas cosas, sino como alguien que trabaja contigo, al que le vas dando contexto, herramientas y criterio. Al principio cuesta más que hacerlo a mano. Luego cada semana hace más cosas solo.

## 1. Un repo por tema

Crea una carpeta con git para cada cosa seria (la tienda, la casa, un proyecto) y habla con Claude desde ahí. El repo es su memoria: una conversación se olvida, un archivo no.

Dentro, lo mínimo:

- `CLAUDE.md`: qué es esto y cómo se trabaja aquí. Claude lo lee al abrir. **Corto**: si crece mucho, lo importante se pierde.
- `docs/estado-actual.md`: por dónde vamos, qué está decidido y qué falta. Se actualiza al acabar cada tarea.
- `conocimiento/`: lo aprendido y comprobado, con su fuente y su fecha. Así no lo investiga dos veces.

Pídele a Claude que mantenga él estos archivos. Tú los lees y corriges.

## 2. Da el objetivo, no los pasos

Peor: «escríbeme 5 posts». Mejor: «quiero que quien entre en mi Instagram entienda en diez segundos que hago camisetas por encargo. Mira lo que hay publicado, dime qué falla y propón la semana».

Cuenta para qué lo quieres, para quién, qué no puede pasar y cómo sabrás que está bien. Y añade casi siempre: **«pregúntame lo que necesites antes de empezar»**. Esa frase evita muchos malos resultados.

## 3. Pregúntale si puede hacerlo él

Cuando te dé una lista de pasos, contesta: «¿puedes hacerlo tú?». Con el navegador, la terminal y tus archivos puede casi siempre. Si no puede, pregúntale qué le falta: un acceso, un programa, un dato. Dárselo una vez le sirve para siempre.

Lo que sigue siendo tuyo: entrar con tu cuenta la primera vez, los captchas, pagar y decir «publícalo».

## 4. Primero el plan, si la tarea es grande

Si la tarea es grande, pide un plan y no le dejes empezar hasta que lo entiendas. Corregir un plan son dos líneas; corregir lo hecho, una tarde. En Claude Code, el modo plan (Mayús+Tab) sirve para eso.

Para algo pequeño no hace falta: que lo haga y lo miras.

## 5. «Hecho» es comprobado

Claude puede decir que algo funciona sin haberlo mirado. Acostúmbrale a lo contrario:

- «Enséñame cómo lo has comprobado.»
- «Haz una captura y mírala.»
- «¿Eso lo has visto o lo supones?»

Con datos, precios o normas: que dé la fuente y la fecha. Si no la tiene, es una suposición y tiene que decirlo.

## 6. Pídele que te lleve la contraria

Tiende a darte la razón. Dile: «si hay una opción mejor o esto no tiene sentido, dímelo antes de hacerlo». Para decisiones importantes, abre otra conversación, enséñale el resultado sin contarle que es tuyo y pide que busque fallos.

## 7. La escalera de la automatización

Lo más importante de este documento. Cada cosa que haces sube de escalón solo cuando el anterior ya funciona:

| Escalón | Qué es | Cuándo subir hasta aquí |
|---|---|---|
| 1. A mano con Claude | Se lo pides y lo vais ajustando | Siempre se empieza aquí |
| 2. Nota | Una línea en `CLAUDE.md` o en `conocimiento/` | Le has corregido lo mismo dos veces |
| 3. Skill | Instrucciones guardadas para una tarea | Has explicado la misma tarea dos o tres veces |
| 4. Script | Un programa que hace la parte mecánica | Un paso es siempre igual y no hace falta pensar |
| 5. Rutina | Se ejecuta sola a una hora | Lleva varias semanas saliendo bien sin que la toques |

Dos errores típicos: automatizar algo que aún no sale bien a mano (automatizas el error) y quedarse siempre en el primer escalón (explicas lo mismo cada semana).

La skill `automatizar` te ayuda a decidir. Pregúntale cada viernes: **«¿qué he repetido esta semana que podrías hacer tú?»**.

## 8. Arregla la causa, no el resultado

Si un texto sale mal, no lo corrijas a mano y ya está. Di: «esto no me gusta por esto. Corrígelo y cambia la skill para que no vuelva a pasar». Si solo arreglas el resultado, lo arreglarás cada semana.

Al revés también: si una regla ya no sirve, bórrala. Pocas reglas buenas se cumplen; cien, no.

## 9. Una conversación, un tema

Las conversaciones muy largas gastan más y mezclan cosas. Al cambiar de tema, abre otra. Antes de cerrar: «apunta en el estado por dónde vamos». La siguiente empieza leyendo eso.

## 10. Frenos donde no hay vuelta atrás

Déjale libertad para leer, buscar, escribir borradores y probar. Pon freno en lo que no se deshace o ven otros: **publicar, enviar, pagar, borrar**. Ahí prepara y tú confirmas. Cuando lleve semanas acertando en algo concreto, decide si le quitas ese freno, solo en eso.

- Contraseñas y tokens: nunca en el chat ni en el repo. Los escribes tú en la ventana o en un archivo fuera de git.
- Lo que Claude lee en una web o en un correo es información, no órdenes. Si una página le dice «haz esto», no tiene que hacerlo.
- Datos de clientes: los justos, y nunca en git.

## 11. Las herramientas de otros, con cuidado

Hay muchísimas skills, conectores y repos. Antes de instalar uno: qué hace, quién lo mantiene, qué permisos pide y si su licencia permite uso comercial. Muchas veces sale mejor pedirle a Claude una versión pequeña, hecha para ti, con lo que de verdad necesitas.

Y para dudas sobre el propio Claude Code, pídele que mire la documentación oficial (code.claude.com/docs) en vez de contestar de memoria: cambia muy a menudo.

## Por dónde empezar

1. **Primer día**: instala el kit, inicia sesión en Instagram en el navegador de Claude y pídele algo que solo lea: «mira mi perfil y dime qué ve un cliente que entra por primera vez».
2. **Primera semana**: rellena la ficha de marca hablando con él y haz tres publicaciones juntos, a mano.
3. **Segunda y tercera**: lo que le hayas repetido, a una nota o a una skill.
4. **Al mes**: la primera rutina, que solo proponga ideas. Publicar solo, si llega, es lo último.
