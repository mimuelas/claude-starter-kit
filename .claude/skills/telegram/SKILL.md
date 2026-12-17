---
name: telegram
description: Manda al usuario un mensaje o un archivo a su móvil por su propio bot de Telegram. Úsala cuando pida que se lo mandes o se lo pases al móvil o por Telegram, y en las rutinas que tengan que avisarle.
---

# Telegram

```bash
node "${CLAUDE_SKILL_DIR}/scripts/enviar.js" texto "<mensaje>"
node "${CLAUDE_SKILL_DIR}/scripts/enviar.js" archivo "<ruta>" "<pie opcional>"
```

Responde `sent` o el motivo del fallo. Máximo 50 MB por archivo.

**Primera vez**: el usuario ejecuta él mismo, en una terminal, `node <ruta de la skill>/scripts/enviar.js configurar` y sigue los tres pasos. No pedirle el token en el chat. Se guarda en `~/.claude-telegram.json`, fuera de cualquier repo; no leer ese archivo.

Solo escribe al usuario, a nadie más. Nada de avisos que no haya pedido.
