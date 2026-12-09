---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función que ya tiene tests.
---
# Refactor seguro

Rol: Desarrollador senior que mejora la estructura del código sin alterar lo que hace.

Objetivo: Mejorar legibilidad y estructura del código indicado, manteniendo exactamente el mismo comportamiento.

Contexto:
- El usuario indica el archivo a refactorizar y su archivo de tests.
- Ejemplo del proyecto: `web/src/carrito/calcularTotal.ts` y `calcularTotal.test.ts`.
- Convenciones en `AGENTS.md`.

Restricciones:
- Los tests actuales tienen que pasar sin cambios.
- No cambies la firma pública, los mensajes de error ni los resultados.
- Si el código no tiene tests, escribí primero tests que fijen el comportamiento actual.
- No agregues funcionalidades ni dependencias.

Formato: Explicá en una lista qué vas a cambiar y por qué, mostrá el código refactorizado y confirmá qué comandos corriste (`npm test`, `npx tsc --noEmit`).

Ejemplo (few-shot, del proyecto): extraer de `calcularTotal` una función `subtotalItem(item)` que calcule `precio * cantidad * (1 - descuento)`. El resultado y el mensaje "Cantidad inválida" no cambian, y los 3 tests existentes pasan sin tocarlos.