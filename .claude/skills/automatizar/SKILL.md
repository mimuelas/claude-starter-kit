---
name: automatizar
description: Convierte algo que el usuario repite en una nota, una skill, un script o una rutina, eligiendo lo más sencillo que funcione. Úsala cuando diga que siempre hace lo mismo, que no quiere volver a explicarlo, "guárdate esto", "haz una skill" o "automatiza esto", cuando pregunte qué podría automatizar, y por iniciativa propia (proponiéndolo en una línea) cuando corrija o explique lo mismo por segunda vez.
---

# Automatizar

## Si pregunta qué automatizar

Mirar `docs/estado-actual.md`, el historial de git y lo hablado. Preguntarle qué hizo esta semana más de una vez y qué le dio pereza. Proponer **tres cosas como mucho**, ordenadas por tiempo ahorrado, y empezar por una.

## Elegir el escalón

Coger el primero que valga:

1. **Nada**: pasa una vez al año, o todavía no sale bien a mano. Decirlo.
2. **Nota**: una preferencia o un dato. Si vale para todo el repo, una línea en `CLAUDE.md`; si es algo aprendido, en `conocimiento/<tema>.md`, con fuente y fecha.
3. **Skill**: una tarea con varios pasos y criterio.
4. **Script**: pasos mecánicos, siempre iguales. Suele ir dentro de una skill, que dice cuándo usarlo.
5. **Rutina**: algo que ya funciona y toca a una hora. Skill `rutinas`.

Antes de crear nada, mirar si ya existe algo parecido y ampliarlo.

## Crear una skill

`.claude/skills/<nombre>/SKILL.md` en el repo, o `~/.claude/skills/` si sirve en todos.

```markdown
---
name: nombre-corto
description: Qué hace y cuándo usarla, con las palabras que diría el usuario. Claude decide si la abre leyendo solo esto.
---

# Título

Para qué sirve, en una frase.

## Pasos
## Límites (qué necesita el OK del usuario)
## Cómo se comprueba que ha salido bien
```

- Escribirla **después de hacer la tarea una vez con el usuario**, con lo que funcionó y lo que hubo que corregir. No de memoria.
- Corta: lo que Claude ya sabe hacer no se explica. Solo lo propio de este negocio y los tropiezos reales.
- Los datos que cambian (precios, horarios) van en un archivo del repo y la skill dice cuál.
- Ni contraseñas ni datos de clientes.

## Comprobar y cerrar

1. Probarla con un caso real en una conversación nueva: ¿se activa sola al pedirlo con palabras normales? ¿El resultado vale sin correcciones?
2. Si no, corregir la skill, no el resultado.
3. Guardar en git y contar al usuario en dos líneas qué hay nuevo y cómo pedirlo.
