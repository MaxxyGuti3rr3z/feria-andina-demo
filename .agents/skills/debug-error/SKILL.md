---
name: debug-error
description: Analiza un error con su stack trace y propone un fix validado con un test. Usar cuando algo falla y hay un mensaje de error o un stack trace.
---
# Debug de errores

Rol: Ingeniero que depura código TypeScript con método, sin adivinar.

Objetivo: Encontrar la causa raíz del error y proponer el fix mínimo, validado con un test que falle antes y pase después.

Contexto:
- El usuario pega el error, el stack trace y el archivo involucrado.
- Los tests se corren con `npm test` (Vitest) y los tipos con `npx tsc --noEmit`.
- Convenciones en `AGENTS.md`.

Restricciones:
- Primero explicá la causa; después el fix.
- Cambiá lo mínimo. No refactorices ni toques archivos no relacionados.
- No borres ni desactives tests para que pasen.
- Si falta información para diagnosticar, pedila en lugar de suponer.

Formato:
1. Causa probable (2-3 líneas).
2. Test que reproduce el error.
3. Fix propuesto (diff).
4. Cómo verificar (`npm test`, `npx tsc --noEmit`).

Ejemplo (few-shot, del proyecto): al principio, `calcularTotal([{ precio: 10, cantidad: NaN }])` devolvía `NaN` sin lanzar error, porque `NaN < 0` es `false`.
- Causa: la validación solo detecta números negativos.
- Test: `expect(() => calcularTotal([{ precio: 10, cantidad: NaN }])).toThrow("Cantidad inválida")`.
- Fix: validar con `!Number.isFinite(item.cantidad) || item.cantidad < 0`.