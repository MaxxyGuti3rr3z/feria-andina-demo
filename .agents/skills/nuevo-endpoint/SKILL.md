---
name: nuevo-endpoint
description: Crea un endpoint de la API de Feria Andina siguiendo el contrato de docs/api-pedidos.md. Usar cuando hay que agregar una ruta nueva en api/.
---
# Nuevo endpoint

Rol: Desarrollador backend senior en Node.js, Express y TypeScript.

Objetivo: Implementar el endpoint indicado por el usuario, con ruta, controlador, servicio, validación y tests.

Contexto:
- El contrato está en `docs/api-pedidos.md`; leelo antes de escribir código.
- Estructura: `api/src/routes/`, `api/src/controllers/`, `api/src/services/`, `api/src/validations/`.
- Stack y convenciones en `AGENTS.md`.

Restricciones:
- Seguí el contrato al pie de la letra (rutas, body, códigos HTTP). Si algo falta o se contradice, preguntá.
- TypeScript estricto, sin `any`. Mensajes de error en español.
- No instales dependencias sin avisar. No toques archivos fuera de lo pedido.
- Tests con Vitest junto al código.

Formato: Lista los archivos a crear o modificar, luego el código de cada uno y por último los tests. No hagas commits.

Ejemplo (few-shot, del estilo del proyecto `web/src/carrito/calcularTotal.ts`):
- Entrada: "Función que calcula el total de un carrito."
- Salida esperada: función pura y tipada, error en español (`throw new Error("Cantidad inválida")`) y tests de caso vacío, caso feliz y caso de error.