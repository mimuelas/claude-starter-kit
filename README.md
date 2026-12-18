# Kit de inicio para Claude Code

Herramientas y forma de trabajar para que Claude haga cosas por ti: usar tu navegador, escribir sin sonar a IA, analizar vídeos, avisarte al móvil y trabajar solo a una hora fija. Es un punto de partida: la idea es que lo cambies y acabes creando tus propias herramientas.

**Empieza por [`docs/filosofia.md`](docs/filosofia.md)**. Vale más que el resto del kit junto.

## Qué trae

| Pieza | Para qué |
|---|---|
| Skill `navegador` | Claude maneja un Chrome o Edge con tus sesiones iniciadas: leer, rellenar, subir archivos, capturas |
| Skill `humanizar` | Textos que no suenan a IA, con tu voz (se rellena contigo la primera vez) |
| Skill `analizar-video` | Convierte un vídeo o un reel en texto y fotogramas para que Claude lo entienda |
| Skill `telegram` | Claude te manda mensajes y archivos al móvil |
| Skill `rutinas` | Claude trabaja solo a una hora fija y te deja un informe |
| Skill `automatizar` | Decide si algo que repites debe ser una nota, una skill, un script o una rutina, y lo crea |
| Skill `pipeline` | Reparte una tarea grande en varios agentes con un plan que apruebas. **Consume muchos tokens**: solo para lo que lo merezca |
| `plantilla-tienda/` | Repo de partida para las redes de una tienda: marca, calendario, material y plan semanal |
| `docs/` | [Filosofía](docs/filosofia.md), [herramientas que existen](docs/herramientas.md), [fronts bonitos](docs/fronts.md), [publicar en redes](docs/redes.md), [hacer vídeos](docs/videos.md) y [reglas para tu CLAUDE.md](docs/reglas-para-claude.md) |

Una **skill** es una carpeta con instrucciones que Claude lee solo cuando hacen falta. No hay que llamarlas por su nombre: pides algo y la usa.

## Instalar

Necesitas [Claude Code](https://code.claude.com/docs) con un plan que lo incluya, Node 20 o superior y Chrome o Edge. Para analizar vídeos, también [`uv`](https://docs.astral.sh/uv/).

```
node instalar.js                          # copia las skills a tu Claude
node instalar.js tienda ../mi-tienda      # crea el repo de tu tienda
```

Después abre Claude en la carpeta de tu tienda y dile: «Léete el CLAUDE.md y empecemos». Él te va preguntando.

Cuando el kit se actualice: `git pull` y `node instalar.js --actualizar`. Eso pisa los cambios que hayas hecho en las skills del kit, salvo tu voz (`voz.md`) y tu configuración (`config.local.json`). Si cambias mucho una skill, ponle otro nombre y ya es tuya.

Probado en Windows 11. En Mac y Linux debería funcionar, pero no está probado.

## Antes de usarlo

- **Lee lo que instalas.** Una skill son instrucciones que Claude va a seguir, vengan de quien vengan. Son archivos cortos; si no entiendes algo, pídele a Claude que te lo explique.
- **El navegador tiene tus sesiones abiertas**: trata esa carpeta de perfil como una contraseña. Mientras esté abierto, cualquier programa de tu PC puede manejarlo; ciérralo con `node <ruta de la skill>/scripts/close.js` cuando no lo uses.
- **Tus contraseñas, tokens y datos de clientes no van a git**, tampoco en un repo privado.
