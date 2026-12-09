# Feria Andina · MVP de pedidos: modelo, contrato y estructura

Documento único con lo aprobado para el MVP de pedidos: modelo de datos, contrato de los tres endpoints, estructura de `api/src` y tabla de validaciones y errores. Al final se incluye la verificación de consistencia entre modelo, endpoints y errores.

## 1. Modelo de datos

### Entidades

```text
cooperativa
  id              BIGINT GENERATED ALWAYS AS IDENTITY   clave primaria
  nombre          VARCHAR(150) NOT NULL UNIQUE
  descripcion     TEXT NULL
  email           VARCHAR(255) NOT NULL UNIQUE
  telefono        VARCHAR(30) NULL
  direccion       VARCHAR(255) NULL
  activa          BOOLEAN NOT NULL DEFAULT true
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT now()

producto
  id              BIGINT GENERATED ALWAYS AS IDENTITY   clave primaria
  cooperativa_id  BIGINT NOT NULL   clave foránea -> cooperativa(id) ON DELETE RESTRICT
  nombre          VARCHAR(150) NOT NULL
  descripcion     TEXT NULL
  precio          NUMERIC(12,2) NOT NULL CHECK (precio >= 0)
  stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
  unidad_medida   VARCHAR(20) NOT NULL DEFAULT 'unidad'
  activo          BOOLEAN NOT NULL DEFAULT true
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
  UNIQUE (cooperativa_id, nombre)

pedido
  id                 BIGINT GENERATED ALWAYS AS IDENTITY   clave primaria
  cooperativa_id     BIGINT NOT NULL   clave foránea -> cooperativa(id) ON DELETE RESTRICT
  cliente_nombre     VARCHAR(150) NOT NULL
  cliente_email      VARCHAR(255) NOT NULL
  direccion_entrega  VARCHAR(255) NOT NULL
  estado             estado_pedido NOT NULL DEFAULT 'pendiente'
  total              NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0)
  creado_en          TIMESTAMPTZ NOT NULL DEFAULT now()
  actualizado_en     TIMESTAMPTZ NOT NULL DEFAULT now()

item_pedido
  id               BIGINT GENERATED ALWAYS AS IDENTITY   clave primaria
  pedido_id        BIGINT NOT NULL   clave foránea -> pedido(id) ON DELETE CASCADE
  producto_id      BIGINT NOT NULL   clave foránea -> producto(id) ON DELETE RESTRICT
  cantidad         INTEGER NOT NULL CHECK (cantidad > 0)
  precio_unitario  NUMERIC(12,2) NOT NULL CHECK (precio_unitario >= 0)
  UNIQUE (pedido_id, producto_id)
```

### Estados del pedido

```sql
CREATE TYPE estado_pedido AS ENUM (
  'pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'
);
```

Flujo: `pendiente → confirmado → en_preparacion → listo → entregado`. `cancelado` es terminal desde `pendiente`, `confirmado` o `en_preparacion`.

### Relaciones

- `cooperativa` 1—N `producto`
- `cooperativa` 1—N `pedido`
- `pedido` 1—N `item_pedido`
- `producto` 1—N `item_pedido`
- `pedido` N—N `producto` a través de `item_pedido`

### Validación en el servicio

Al crear o modificar un `item_pedido`: `producto.cooperativa_id = pedido.cooperativa_id`; si no coincide, se rechaza la operación.

## 2. Contrato de endpoints

### Representación de pedido

```json
{
  "id": 1,
  "cooperativa_id": 1,
  "cliente_nombre": "Ana Pérez",
  "cliente_email": "ana@example.com",
  "direccion_entrega": "Av. Principal 123",
  "estado": "pendiente",
  "total": 59.98,
  "creado_en": "2026-12-04T18:00:00Z",
  "actualizado_en": "2026-12-04T18:00:00Z",
  "items": [
    {
      "id": 1,
      "pedido_id": 1,
      "producto_id": 1,
      "cantidad": 2,
      "precio_unitario": 29.99
    }
  ]
}
```

### 1. Crear pedido

- **Método:** `POST`
- **Ruta:** `/pedidos`
- **Cuerpo:**

```json
{
  "cooperativa_id": 1,
  "cliente_nombre": "Ana Pérez",
  "cliente_email": "ana@example.com",
  "direccion_entrega": "Av. Principal 123",
  "items": [
    { "producto_id": 1, "cantidad": 2 }
  ]
}
```

- **Respuesta exitosa:** `201 Created` → representación de pedido con `estado: "pendiente"`.
- **Errores:**
  - `400` — campos obligatorios ausentes, tipos inválidos, `items` vacío, `cantidad <= 0` o `producto_id` repetido.
  - `404` — `cooperativa_id` inexistente.
  - `404` — `producto_id` inexistente.
  - `409` — cooperativa inactiva, producto inactivo, stock insuficiente o producto ajeno a la cooperativa del pedido.

### 2. Consultar pedido

- **Método:** `GET`
- **Ruta:** `/pedidos/:id`
- **Cuerpo:** ninguno.
- **Respuesta exitosa:** `200 OK` → representación de pedido.
- **Errores:**
  - `400` — `id` inválido.
  - `404` — pedido inexistente.

### 3. Cambiar estado

- **Método:** `PATCH`
- **Ruta:** `/pedidos/:id/estado`
- **Cuerpo:**

```json
{ "estado": "confirmado" }
```

- **Respuesta exitosa:** `200 OK` → representación de pedido con el `estado` actualizado.
- **Errores:**
  - `400` — `id` inválido o `estado` fuera de los valores definidos.
  - `404` — pedido inexistente.
  - `409` — transición no permitida desde el estado actual.
- **Transiciones permitidas:**
  - `pendiente → confirmado | cancelado`
  - `confirmado → en_preparacion | cancelado`
  - `en_preparacion → listo | cancelado`
  - `listo → entregado`
  - `entregado` y `cancelado`: terminales.

## 3. Estructura de api/src

```text
api/src/
├── app.ts                          — configuración de Express, registro de rutas y del middleware de errores
├── config/
│   └── database.ts                 — pool de conexión a Postgres
├── errors/
│   ├── AppError.ts                 — errores 400, 404 y 409
│   └── errorHandler.ts             — middleware que convierte los errores en respuestas HTTP
├── routes/
│   └── pedidos.routes.ts           — POST /pedidos, GET /pedidos/:id, PATCH /pedidos/:id/estado
├── controllers/
│   └── pedidos.controller.ts       — request/response de los tres endpoints
├── services/
│   └── pedidos.service.ts          — reglas de negocio, stock, cooperativa y transiciones de estado
└── validations/
    └── pedidos.validation.ts       — esquemas del body y de los parámetros
```

| Endpoint | Archivo |
|---|---|
| `POST /pedidos` | `routes/pedidos.routes.ts` |
| `GET /pedidos/:id` | `routes/pedidos.routes.ts` |
| `PATCH /pedidos/:id/estado` | `routes/pedidos.routes.ts` |

Los tres comparten `pedidos.controller.ts`, `pedidos.service.ts` y `pedidos.validation.ts`.

## 4. Validaciones y errores

### POST /pedidos

| Validación | Archivo | HTTP | Mensaje |
|---|---|---|---|
| Campos obligatorios: `cooperativa_id`, `cliente_nombre`, `cliente_email`, `direccion_entrega`, `items` | `validations/pedidos.validation.ts` | 400 | "Faltan campos obligatorios" |
| Tipos: `cooperativa_id` y `producto_id` enteros; nombres y dirección texto; `items` arreglo | `validations/pedidos.validation.ts` | 400 | "Tipos de datos inválidos" |
| Longitudes: `cliente_nombre` ≤ 150, `cliente_email` ≤ 255, `direccion_entrega` ≤ 255 | `validations/pedidos.validation.ts` | 400 | "Longitud de campo inválida" |
| Formato de `cliente_email` | `validations/pedidos.validation.ts` | 400 | "Correo electrónico inválido" |
| `items` no vacío | `validations/pedidos.validation.ts` | 400 | "items no puede estar vacío" |
| `cantidad > 0` | `validations/pedidos.validation.ts` | 400 | "La cantidad debe ser mayor a cero" |
| `producto_id` no repetido en `items` | `validations/pedidos.validation.ts` | 400 | "producto_id repetido en items" |
| Existencia de `cooperativa_id` | `services/pedidos.service.ts` | 404 | "Cooperativa inexistente" |
| Existencia de `producto_id` | `services/pedidos.service.ts` | 404 | "Producto inexistente" |
| `cooperativa.activa = true` | `services/pedidos.service.ts` | 409 | "La cooperativa está inactiva" |
| `producto.activo = true` | `services/pedidos.service.ts` | 409 | "El producto está inactivo" |
| `stock >= cantidad` | `services/pedidos.service.ts` | 409 | "Stock insuficiente" |
| `producto.cooperativa_id = pedido.cooperativa_id` | `services/pedidos.service.ts` | 409 | "El producto no pertenece a la cooperativa del pedido" |

### GET /pedidos/:id

| Validación | Archivo | HTTP | Mensaje |
|---|---|---|---|
| `id` entero positivo | `validations/pedidos.validation.ts` | 400 | "El id del pedido es inválido" |
| Existencia del pedido | `services/pedidos.service.ts` | 404 | "Pedido inexistente" |

### PATCH /pedidos/:id/estado

| Validación | Archivo | HTTP | Mensaje |
|---|---|---|---|
| `id` entero positivo | `validations/pedidos.validation.ts` | 400 | "El id del pedido es inválido" |
| `estado` obligatorio | `validations/pedidos.validation.ts` | 400 | "El estado es obligatorio" |
| `estado` dentro de `estado_pedido` | `validations/pedidos.validation.ts` | 400 | "Estado inválido" |
| Existencia del pedido | `services/pedidos.service.ts` | 404 | "Pedido inexistente" |
| Transición permitida según el estado actual | `services/pedidos.service.ts` | 409 | "Transición de estado no permitida" |

Los errores se construyen en `errors/AppError.ts` y se convierten en respuestas HTTP en `errors/errorHandler.ts`.

## 5. Verificación de consistencia

### Comprobaciones que pasan

- **Campos:** la representación usa los campos de `pedido` y `item_pedido`; el cuerpo de `POST /pedidos` usa `cooperativa_id`, `cliente_nombre`, `cliente_email`, `direccion_entrega` e `items` (`producto_id`, `cantidad`), todos presentes en el modelo.
- **Estados:** el enum del modelo coincide con los valores aceptados por `PATCH /pedidos/:id/estado`; las transiciones del contrato coinciden con el flujo aprobado, con `cancelado` terminal desde `pendiente`, `confirmado` y `en_preparacion`.
- **Códigos:** `400` para formato, `404` para recursos inexistentes (`cooperativa_id`, `producto_id`, `pedido`) y `409` para conflictos de negocio (inactivos, stock, cooperativa distinta, transición inválida) coinciden entre el contrato y la tabla de validaciones.

### Inconsistencias y puntos no especificados

1. La regla del servicio dice "al crear o modificar un `item_pedido`", pero el contrato no define ningún endpoint para modificar ítems: solo `POST /pedidos`, `GET /pedidos/:id` y `PATCH /pedidos/:id/estado`.
2. La tabla de validaciones incluye controles y mensajes que no figuran en la lista aprobada de errores del contrato: longitudes máximas derivadas de los `VARCHAR`, formato de `cliente_email`, `estado` obligatorio en el `PATCH` y la precisión "`id` entero positivo" frente a "`id` inválido". No introducen campos ni estados nuevos, pero sí mensajes adicionales.
3. El contrato no define el formato del cuerpo de los errores, aunque la tabla enumera mensajes en español y la estructura incluye `errors/errorHandler.ts`.
4. El contrato no especifica cómo se obtienen `total` y `precio_unitario` en la respuesta ni cómo se afecta `stock` después de crear un pedido; el modelo y la representación sí los incluyen.


## 6. Decisiones y reglas complementarias

- **Cálculo del pedido:** el servidor toma `precio_unitario` de `producto.precio` al crear el pedido y calcula `total` como la suma de `precio_unitario * cantidad` de todos los ítems. El cliente nunca envía precios.
- **Stock:** se descuenta al crear el pedido, en la misma transacción, y se devuelve si el pedido pasa a cancelado.
- **Formato de errores:** todas las respuestas de error devuelven `{ "error": "mensaje en español" }` con el código HTTP correspondiente.
- **Regla de cooperativa:** se verifica solo al crear el pedido, porque no hay endpoint para modificar ítems.
