# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Gemini (Antigravity CLI, `agy`), rama `ia/herramienta-a`
- Herramienta B: GitHub Copilot, rama `ia/herramienta-b`

Las dos recibieron exactamente el mismo prompt.

## Comparación
| Criterio | Herramienta A (Gemini) | Herramienta B (Copilot) |
|---|---|---|
| Tiempo hasta una versión aceptable | Menos de 1 minuto, 1 iteración | Menos de 1 minuto, 1 iteración |
| Correcciones necesarias | Ninguna en el código. El editor marcaba errores de TypeScript, pero venían de la configuración del proyecto (`tsconfig` y `package.json`), no del código de la IA. Se corrigieron en `main`. | Ninguna |
| Tests (¿pasan? ¿cubren casos borde?) | Pasan 3 de 3. Cubren los 3 casos pedidos, sin casos borde extra. | Pasan 3 de 3. Cubren los 3 casos pedidos, sin casos borde extra. |
| Fidelidad a AGENTS.md | Sin `any`, nombres y mensajes en español, comentario explicativo y tipo exportado. Solo tocó los 2 archivos pedidos. Solo corrió `npm test`, no `tsc`. | Sin `any`, en español. Tocó solo los 2 archivos pedidos. Corrió `npm test` y `tsc --noEmit`. No exportó la interfaz `ItemCarrito`. |

Evidencia:

![Tests con Gemini](evidencia-gemini.png)
![Tests con GitHub Copilot](evidencia-githubcopilot.png)

## Qué acepté, qué corregí y por qué
Acepté el código de las dos herramientas sin cambios, porque cumplen lo pedido: los 3 tests pasan, el proyecto compila con `tsc --noEmit` y el mensaje de error es exactamente "Cantidad inválida".

Las dos usan la misma fórmula (`precio * cantidad * (1 - descuento)`) y redondean el total al final con `Math.round`, no item por item. Por eso no hubo diferencias importantes en el resultado.

Lo único que corregí fue la configuración del proyecto (agregar `"type": "module"` y ajustar `tsconfig.json`), porque el editor marcaba errores de TypeScript que no eran culpa de la IA. Lo hice en `main`, antes de crear la rama B, para que las dos herramientas se compararan en igualdad de condiciones.

Diferencias menores: Gemini exportó la interfaz `ItemCarrito` y agregó un comentario; Copilot no exportó la interfaz y su test usa un caso que sí obliga a redondear (19.99 × 2 × 0.85 = 33.983, que da 33.98).

## Un caso borde que el prompt no contemplaba
Un descuento fuera del rango de 0 a 1. El prompt dice que el descuento va de 0 a 1, pero no pide validarlo ni dice qué hacer si no se cumple. Por la fórmula, con `descuento: 1.5` y un producto de precio 100, el total daría -50 (negativo), y con `descuento: -0.2` el total subiría. Ninguna de las dos herramientas lo valida. Lo dejé documentado sin corregirlo porque excede lo pedido.

## Para qué tarea usaría cada herramienta
- Copilot: tareas chicas y puntuales dentro del editor, porque resolvió rápido y verificó por su cuenta con `tsc` y los tests.
- Gemini (Antigravity CLI): Mas para planificacion de tareas ya que al ser modelos gratuitos no hay mucho margen para implementacion. En esta tarea tan simple no hubo diferencia de calidad.