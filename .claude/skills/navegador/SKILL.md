---
name: navegador
description: Maneja un navegador real (Chrome o Edge) con las sesiones iniciadas del usuario, sin MCP ni extensión. Úsala siempre que haya que ver, leer o tocar algo en una web - abrir páginas, hacer clic, rellenar formularios, subir archivos, sacar capturas, extraer datos o manejar un panel (Instagram, Meta Business Suite, la tienda online, el correo). Si el usuario tiene sesión en una web, mirar ahí antes de preguntarle algo que se ve en pantalla.
---

# Navegador

Un Chrome o Edge aparte, con su propio perfil, que Claude maneja con `playwright-core` por CDP (el protocolo de depuración del navegador). El usuario inicia sesión una vez en cada web y la sesión queda guardada en ese perfil.

## 0. Primera vez

1. Chrome es el de serie. Para usar Edge, crear `scripts/config.local.json` con `{ "browser": "edge" }` (puerto y carpeta del perfil: ver `config.js`).
2. `cd "${CLAUDE_SKILL_DIR}/scripts" && npm install` (Node 20 o superior).
3. `node launch.js https://www.instagram.com` abre la web en ese navegador: el usuario entra con su cuenta. Repetir con cada web que haga falta.
4. Apuntar en el `CLAUDE.md` del repo qué webs tienen sesión y con qué cuenta. Nunca contraseñas.

## 1. Arrancar

`node "${CLAUDE_SKILL_DIR}/scripts/launch.js"`. Si ya estaba abierto, lo dice y se usa ese. Para una página pública sin sesión no hace falta: `{ launch: true }` abre uno desechable.

## 2. Scripts pequeños

Un script por paso, en `.tmp/` (fuera de git), nunca uno enorme. Siempre con `run()`, que conecta, cierra su ventana y termina:

```js
const { run, shot } = require('<ruta de la skill>/scripts/lib')
run(async ({ page }) => {
  await page.goto('https://example.com', { waitUntil: 'load' })
  console.log(await page.locator('body').ariaSnapshot())
  await shot(page, '.tmp/captura.png', { w: 1440, h: 900, dsf: 1, mobile: false })
}, { newPage: true })
```

| Opción | Para qué |
|---|---|
| `{ newPage: true }` | Ventana propia en segundo plano; se cierra al acabar |
| `{ newPage: true, keepTab: true }` | La deja abierta e imprime su id |
| `{ tab: '<id>' }` | Sigue en esa pestaña |
| `{ urlFilter: 'texto' }` | Una pestaña que abrió el usuario |
| `{ launch: true }` | Navegador desechable, sin sesión |

## 3. Cómo interactuar

- **Leer**: `ariaSnapshot()` del contenedor que interesa, filtrado. Las páginas enteras son enormes.
- **Pulsar**: `getByRole(...)`. Si algo tapa el botón: `locator.evaluate(el => el.click())`.
- **Snapshot vacío**: el contenido suele estar en un iframe; buscarlo en `page.frames()`.
- **Esperar** un elemento concreto, nunca `networkidle` ni tiempos fijos.
- **Campo que no activa el botón tras `fill()`**: `click()` y `page.keyboard.type(texto, { delay: 100 })`.
- **Subir archivos**: `page.waitForEvent('filechooser')` y clic en el botón, o `locator('input[type=file]').setInputFiles(ruta)`.
- **Descargar**: `waitForEvent('download')` no salta aquí. Usar `Browser.setDownloadBehavior` por CDP con una carpeta absoluta y esperar a que aparezca el archivo.
- **Capturas**: con `shot()`, no con `page.screenshot()`, que se cuelga. Por defecto sale en tamaño móvil. Abrir la imagen y mirarla antes de darla por buena.
- **Comprobar** cada cambio: recargar y volver a leer. Un clic puede no hacer nada sin dar error.

## 4. Límites

- **Publicar, enviar, pagar o borrar**: solo si el usuario lo ha pedido para eso en concreto. Si no, dejarlo en borrador y enseñárselo. Un aviso inesperado también es motivo para parar.
- **Captcha o bloqueo**: `captcha(page)` trae la ventana delante; lo resuelve el usuario. No reintentar a ciegas ni intentar esquivarlo.
- **Contraseñas**: lo normal es que las teclee el usuario en la ventana. Si un script tiene que escribir una, `fillSecret()`, que la oculta en la salida. No leer ni capturar páginas de claves, tokens o códigos de recuperación.
- **El perfil vale como sus cuentas**: no se copia a otro PC, no se sube a git, no se borran sus cookies.
- **Redes sociales**: ritmo de persona. Nada de seguir, comentar o escribir en masa: cierran cuentas por eso.

## 5. Cerrar

`node "${CLAUDE_SKILL_DIR}/scripts/close.js"` cierra solo este navegador. Nunca matar todos los procesos de Chrome o Edge: se llevaría el del usuario.

## Cuando algo falle

Arreglarlo y apuntar aquí lo aprendido en una línea, con la fecha. Así mejora la skill con el uso.
