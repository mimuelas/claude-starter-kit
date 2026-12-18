---
name: pipeline
description: Tarea grande que conviene repartir - tres o más partes independientes que pesan (diez minutos o más, o tres archivos o más), más de treinta minutos, o que debe sobrevivir al chat. Propone un plan que el usuario aprueba y lo reparte en agentes con comprobaciones. NO para un cambio pequeño, una pregunta o una lectura. Consume muchísimos tokens.
argument-hint: "[tarea]"
metadata:
  version: "1.0"
---

# Pipeline: repartir una tarea grande

**Aviso de coste**: cada agente tiene su propio contexto y lee sus archivos. Una tarea con pipeline puede gastar varias veces lo de una sesión normal. Úsalo solo si la tarea lo justifica, y nunca en un plan con cuota baja.

## 1. Medir si encaja

Cuenta las partes independientes, el tiempo y los archivos que tocan. Si hay menos de tres partes, o es un cambio de un archivo, hazlo en la sesión normal y di por qué.

## 2. Explorar y planificar

Lee lo necesario antes de repartir: no se planifica a ciegas. Escribe el plan con:

- Las partes, con qué archivos toca cada una.
- Qué partes van en secuencia (las que tocan el mismo archivo) y cuáles en paralelo.
- La comprobación de cada parte (tests, build, captura) y de la tarea entera.

Enseña el plan al usuario y **espera su OK** antes de lanzar nada.

## 3. Repartir

- Cada parte es un agente (`Agent`) en segundo plano, con un brief completo: objetivo, lo que ya se descartó, archivos, qué devolver. Sin contexto, no sabe nada.
- Como máximo tres o cuatro agentes a la vez.
- No uses `fork` (hereda todo el contexto y cuesta más): usa un agente nuevo.
- Los agentes no hacen commit: lo hace la sesión principal, parte a parte, tras revisar.

## 4. Revisar

- Lee lo que devuelve cada agente y compáralo con el plan.
- Ejecuta tú las comprobaciones. No te fíes de un «funciona» sin verlo.
- Si la tarea es grande, un revisor nuevo, que no haya hecho nada, lee el resultado al final.

## 5. Cerrar

- Un commit por parte, con su mensaje.
- Actualiza `docs/estado-actual.md` si el repo lo tiene.
- Informa en pocas líneas: qué se hizo, qué se comprobó y qué queda.

## No hacer

- No lances agentes que dependan unos de otros sin orden.
- No repitas en la sesión principal lo que ya hizo un agente.
- No dejes la tarea a medias sin decir qué falta y por qué.
