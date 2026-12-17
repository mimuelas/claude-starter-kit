---
name: rutinas
description: Crea, prueba y revisa tareas que Claude hace solo a una hora fija (cada mañana, cada lunes) sin nadie delante. Úsala cuando el usuario quiera que algo se repita, se haga solo o le llegue preparado a una hora, y cuando pregunte qué rutinas tiene o por qué una no ha funcionado.
---

# Rutinas

Antes de crear una: ¿esto ya sale bien a mano? Si no, primero se hace unas cuantas veces con el usuario.

## Dónde se ejecuta

| Opción | Cuándo |
|---|---|
| **Tarea programada de la app de escritorio** | La fácil. Usa los archivos del ordenador. La app tiene que estar abierta |
| **Tarea en la nube** | No depende del ordenador encendido, pero no ve el navegador ni los archivos locales |
| **`rutina.js` con el programador del sistema** | Sin la app abierta, con informe en el repo y aviso por Telegram |

Las dos primeras cambian a menudo: confirmarlo en code.claude.com/docs/en/scheduled-tasks antes de montarlas.

## Con `rutina.js`

1. Crear `rutinas/<nombre>/prompt.md` en el repo. La sesión empieza sin saber nada, así que debe decir:
   - Para qué sirve y qué archivos leer.
   - Qué hacer, paso a paso.
   - **Cuándo está bien, cuándo hay un problema y qué resultados vacíos son normales.**
   - Cómo contestar: corto, y que el último mensaje sea el informe entero.
2. Permisos: por defecto solo lee y busca en internet. Si necesita algo más, `config.json` al lado con `allowedTools`, lo mínimo. Enseñárselo al usuario antes. Se suman a los permisos que ya tenga dados en su configuración de Claude.
3. **Probarla ahora y leer el informe.** Una rutina sin probar no está hecha:
   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/rutina.js" "<carpeta del repo>" <nombre> --telegram
   ```
4. Programarla, con el OK del usuario y rutas completas:
   - **Windows**: Programador de tareas, con `StartWhenAvailable` para que se ejecute más tarde si a esa hora el ordenador estaba apagado.
     ```powershell
     $a = New-ScheduledTaskAction -Execute (Get-Command node).Source -Argument '"<ruta>\rutina.js" "<repo>" <nombre> --telegram'
     $t = New-ScheduledTaskTrigger -Daily -At 08:00
     $s = New-ScheduledTaskSettingsSet -StartWhenAvailable
     Register-ScheduledTask -TaskName 'claude-<nombre>' -Action $a -Trigger $t -Settings $s
     ```
   - **Mac y Linux**: `cron` o `launchd`.
5. Comprobar al día siguiente que ha corrido de verdad.

## Límites

- Una rutina **propone y prepara**. No publica, envía, paga ni borra.
- Cada ejecución gasta del plan de Claude: mejor una al día útil que diez por si acaso.
- Si nadie lee el informe durante dos semanas, se quita.

## Si falla

El informe empieza por `LA RUTINA HA FALLADO` y trae el motivo. Lo habitual: no encuentra `claude` (poner su ruta completa en la variable `CLAUDE_BIN`), la sesión de Claude ha caducado (abrirlo y entrar) o le falta un permiso.
