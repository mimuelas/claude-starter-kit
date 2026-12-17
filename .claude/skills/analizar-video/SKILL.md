---
name: analizar-video
description: Convierte un vídeo en texto y fotogramas para poder analizarlo - reels de Instagram, TikTok, shorts, YouTube o un archivo del ordenador. Úsala cuando el usuario pase el enlace de un vídeo o pregunte qué dice, por qué funciona, cómo está hecho, o quiera hacer uno parecido, y para revisar un vídeo propio antes de publicarlo.
---

# Analizar un vídeo

Claude no reproduce vídeo: lee la transcripción y mira fotogramas sueltos. Esta skill saca las dos cosas.

```bash
uv run --project "${CLAUDE_SKILL_DIR}/scripts" python "${CLAUDE_SKILL_DIR}/scripts/analizar.py" "<enlace o archivo>" --every 2
```

Deja en `analisis/<nombre>/` de la carpeta actual: `transcript.txt` (texto con su minuto), `frames/` (un fotograma cada `--every` segundos, 5 si no se dice) y el vídeo. Necesita `uv`; lo demás se instala solo la primera vez.

- Usa los subtítulos de la plataforma si los hay. Si no, transcribe en el ordenador con Whisper, que la primera vez descarga el modelo.
- El texto sale mal: `--force-whisper --model large-v3-turbo` (más lento) y `--language es`.
- «login» o «empty media response»: el vídeo no es público. Pedir al usuario el archivo.
- «confirm you're not a bot» en YouTube: probar más tarde o pedir el archivo.
- Las canciones se transcriben mal.

## Qué mirar

Leer la transcripción entera y abrir los fotogramas, sobre todo los del principio. Contar:

1. **Primer segundo**: qué se ve y qué se dice.
2. **Promesa** y en qué momento se cumple.
3. **Estructura**, con sus segundos.
4. **Ritmo**: palabras por segundo y cada cuánto cambia la imagen.
5. **Petición final**.
6. **Qué se puede aprovechar** y qué no encaja con el negocio del usuario.

Distinguir lo que se ve de lo que se supone: «empieza con un número» se ve; «por eso funcionó» es una hipótesis.

Se aprovecha el patrón, nunca las imágenes, la música ni el texto de otro. Lo que merezca la pena se apunta en `conocimiento/` del repo, con el enlace y la fecha.

Si es un vídeo propio: comprobar que se dice lo que pone el guion, que nada llega tarde y que los subtítulos se leen.
