# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Opencode. Trabajé en la rama `m3/catalogo` con commits chicos y revisé cada propuesta antes de commitearla.

Dependencias agregadas (la consigna las exige y `AGENTS.md` pide avisar):
- `api/`: express, pg, supertest, vitest, typescript y sus tipos (@types/express, @types/pg, @types/supertest, @types/node).
- `web/`: react, react-dom, @reduxjs/toolkit, react-redux, vite, @vitejs/plugin-react, @testing-library/react, @testing-library/jest-dom, jsdom, @types/react, @types/react-dom y @types/node.

## Decisiones sobre el código de la IA

### 1. Endpoint GET /productos (validación y SQL)
- Decisión: 🟢 aceptar
- Por qué: valida `cooperativaId` y `pagina` con una regex y `Number.isSafeInteger`, responde 400 con `{ error }`, el 500 es genérico y no filtra el error de la base, el SQL usa `$1, $2, $3` con los valores en un array, trae solo `id, nombre, precio, stock` y tiene `ORDER BY id` para que la paginación sea estable.
- Qué cambié: nada. Usé la tabla `producto` (singular) para coincidir con el modelo de datos de la M2.

### 2. Test del endpoint con `stringContaining`
- Decisión: 🟡 ajustar
- Por qué: el test solo comprobaba el inicio del SQL. Al cambiar `$1` por `$2` en el `WHERE`, los 3 tests seguían en verde, o sea que no protegían el filtro por cooperativa.
- Qué cambié: el test ahora compara el SQL completo y los parámetros `[3, 20, 20]`. Al hacerlo falló por espacios de más en el texto que pegué; lo dejé en una sola línea.

### 3. app.ts sin prefijo /api
- Decisión: 🟡 ajustar
- Por qué: la herramienta montó las rutas en `/productos`, pero el front llama a `/api/productos` y el proxy de Vite apunta a `/api`.
- Qué cambié: `aplicacion.use('/api', crearRutasProductos())`.

### 4. Slice, Catalogo y TarjetaProducto
- Decisión: 🟢 aceptar
- Por qué: sin `any`, con los hooks tipados `useAppSelector` y `useAppDispatch`, `key={producto.id}`, `role="alert"` en el error, dependencias correctas en `useEffect`, estado compartido en Redux (no en `useState`) y la tarjeta oculta el precio cuando el stock es 0.
- Qué cambié: nada.

### 5. Correcciones que hizo la propia herramienta
- Decisión: 🟡 ajustar (las revisé y las acepté)
- Por qué: exportó el tipo del state del slice por `declaration: true` (error TS4023) y cambió el test del precio a `/\$\s*12,50/` porque `Intl.NumberFormat('es-AR')` usa un espacio no separable (NBSP). También agregó `afterEach(cleanup)` para aislar los renders.
- Qué cambié: nada; verifiqué que `tsc` y los tests pasan.

### 6. Cast `as Producto[]` en el slice
- Decisión: 🟡 ajustar (anotado, no cambiado)
- Por qué: el slice asume que la API devuelve el formato correcto sin validarlo. En un MVP es aceptable, pero queda como mejora.
- Qué cambié: nada.

## Prueba de los tests
En `TarjetaProducto.tsx` probé tres roturas, una por vez, y restauré con `git restore` después de cada una:
- Cambié la condición `stock === 0` por `false` (muestra el precio siempre): falló el test «muestra "Sin stock" y no muestra el precio».
- Cambié el `h3` por un `div`: falló el test del encabezado.
- Cambié el texto «Sin stock» por «Agotado»: falló el test del caso sin stock.

En el back cambié `$1` por `$2` en el `WHERE` del servicio y los 3 tests seguían en verde, porque solo comprobaban el inicio del SQL. Endurecí el test para comparar el SQL completo (decisión 2). Con eso, los tests del front y del back fallan cuando el código se rompe.
