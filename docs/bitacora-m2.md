# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Opencode modelo Hy4 flash modo plan. Usé un solo chat para toda la cadena, y en cada paso pegué lo aprobado del paso anterior.

## Cadena de prompts

### Paso 1 · Modelo de datos
- Prompt: Diseñá el modelo de datos del MVP de Feria Andina: cooperativas, productos y pedidos (con sus ítems). Stack: Node.js + Express + Postgres. Dame cada entidad con sus campos y tipos, claves primarias y foráneas, y las relaciones (1-N, N-N). Incluí los estados posibles del pedido. No diseñes nada más que esto . Luego pedí un ajuste: un pedido pertenece a una sola cooperativa.
- Qué revisé: las relaciones, las claves foráneas, los estados del pedido y que el modelo respetara el MVP.
- Qué corregí y por qué: la IA había asumido pedidos con productos de varias cooperativas. Lo cambié a un pedido por cooperativa (`cooperativa_id` en `pedido`) para que cada cooperativa gestione su propio pedido y estado. También simplifiqué el modelo: la IA propuso claves foráneas compuestas, y las dejé afuera porque es un MVP y la regla se valida en el servicio. Además descarté un bloque de la respuesta que traía texto de razonamiento y un carácter chino, y usé solo la versión final.

### Paso 2 · Contrato de endpoints
- Prompt: Con este modelo de datos aprobado:

Entidades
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
Estados del pedido
CREATE TYPE estado_pedido AS ENUM (
  'pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'
);
Flujo: pendiente → confirmado → en_preparacion → listo → entregado. cancelado es terminal desde pendiente, confirmado o en_preparacion.
Relaciones
- cooperativa 1—N producto
- cooperativa 1—N pedido
- pedido 1—N item_pedido
- producto 1—N item_pedido
- pedido N—N producto a través de item_pedido
Validación en el servicio
Al crear o modificar un item_pedido: producto.cooperativa_id = pedido.cooperativa_id; si no coincide, se rechaza la operación.

Diseñá el contrato de los endpoints para: crear un pedido, consultarlo y cambiar su estado. Por cada endpoint: método, ruta, body, respuestas exitosas y errores (con código HTTP). Usá solo los campos del modelo y los estados definidos. 

Después pedí un ajuste.
- Qué revisé: que usara solo campos y estados del modelo, que las transiciones coincidieran y que los códigos HTTP fueran coherentes.
- Qué corregí y por qué: los IDs inexistentes devolvían 400 y los pasé a 404, dejando el 400 solo para errores de formato. Agregué un 409 por cooperativa o producto inactivo y stock insuficiente, y un 400 por `producto_id` repetido, porque el modelo ya tenía esos campos y la restricción `UNIQUE (pedido_id, producto_id)` y el contrato no los contemplaba.

### Paso 3 · Estructura en Express
- Prompt:Con este modelo y contrato aprobados:

Entidades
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
Estados del pedido
CREATE TYPE estado_pedido AS ENUM (
  'pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'
);
Flujo: pendiente → confirmado → en_preparacion → listo → entregado. cancelado es terminal desde pendiente, confirmado o en_preparacion.
Relaciones
- cooperativa 1—N producto
- cooperativa 1—N pedido
- pedido 1—N item_pedido
- producto 1—N item_pedido
- pedido N—N producto a través de item_pedido
Validación en el servicio
Al crear o modificar un item_pedido: producto.cooperativa_id = pedido.cooperativa_id; si no coincide, se rechaza la operación.



Representación de pedido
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
1. Crear pedido
- Método: POST
- Ruta: /pedidos
- Cuerpo:
{
  "cooperativa_id": 1,
  "cliente_nombre": "Ana Pérez",
  "cliente_email": "ana@example.com",
  "direccion_entrega": "Av. Principal 123",
  "items": [
    { "producto_id": 1, "cantidad": 2 }
  ]
}
- Respuesta exitosa: 201 Created → representación de pedido con estado: "pendiente".
- Errores:
- 400 — campos obligatorios ausentes, tipos inválidos, items vacío, cantidad <= 0 o producto_id repetido.
- 404 — cooperativa_id inexistente.
- 404 — producto_id inexistente.
- 409 — cooperativa inactiva, producto inactivo, stock insuficiente o producto ajeno a la cooperativa del pedido.
2. Consultar pedido
- Método: GET
- Ruta: /pedidos/:id
- Cuerpo: ninguno.
- Respuesta exitosa: 200 OK → representación de pedido.
- Errores:
- 400 — id inválido.
- 404 — pedido inexistente.
3. Cambiar estado
- Método: PATCH
- Ruta: /pedidos/:id/estado
- Cuerpo:
{ "estado": "confirmado" }
- Respuesta exitosa: 200 OK → representación de pedido con el estado actualizado.
- Errores:
- 400 — id inválido o estado fuera de los valores definidos.
- 404 — pedido inexistente.
- 409 — transición no permitida desde el estado actual.
- Transiciones permitidas:
- pendiente → confirmado | cancelado
- confirmado → en_preparacion | cancelado
- en_preparacion → listo | cancelado
- listo → entregado
- entregado y cancelado: terminales.


Proponé la estructura de carpetas de api/src (routes, controllers, services, validations) y qué archivo contiene cada endpoint. Solo la estructura, no código. 
- Qué revisé: que estuvieran `routes`, `controllers`, `services` y `validations`, que cada endpoint tuviera su lugar y que las responsabilidades de cada capa fueran claras.
- Qué corregí y por qué: Amplié la estructura con app.ts, config/database.ts y errors/, porque la propuesta original no decía dónde se configura Express, dónde va la conexión a Postgres ni quién traduce los errores a 400, 404 y 409.

### Paso 4 · Validaciones y errores
- Prompt: 

  Con este contrato y estructura aprobados:
  
Entidades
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
Estados del pedido
CREATE TYPE estado_pedido AS ENUM (
  'pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'
);
Flujo: pendiente → confirmado → en_preparacion → listo → entregado. cancelado es terminal desde pendiente, confirmado o en_preparacion.
Relaciones
- cooperativa 1—N producto
- cooperativa 1—N pedido
- pedido 1—N item_pedido
- producto 1—N item_pedido
- pedido N—N producto a través de item_pedido
Validación en el servicio
Al crear o modificar un item_pedido: producto.cooperativa_id = pedido.cooperativa_id; si no coincide, se rechaza la operación.



Representación de pedido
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
1. Crear pedido
- Método: POST
- Ruta: /pedidos
- Cuerpo:
{
  "cooperativa_id": 1,
  "cliente_nombre": "Ana Pérez",
  "cliente_email": "ana@example.com",
  "direccion_entrega": "Av. Principal 123",
  "items": [
    { "producto_id": 1, "cantidad": 2 }
  ]
}
- Respuesta exitosa: 201 Created → representación de pedido con estado: "pendiente".
- Errores:
- 400 — campos obligatorios ausentes, tipos inválidos, items vacío, cantidad <= 0 o producto_id repetido.
- 404 — cooperativa_id inexistente.
- 404 — producto_id inexistente.
- 409 — cooperativa inactiva, producto inactivo, stock insuficiente o producto ajeno a la cooperativa del pedido.
2. Consultar pedido
- Método: GET
- Ruta: /pedidos/:id
- Cuerpo: ninguno.
- Respuesta exitosa: 200 OK → representación de pedido.
- Errores:
- 400 — id inválido.
- 404 — pedido inexistente.
3. Cambiar estado
- Método: PATCH
- Ruta: /pedidos/:id/estado
- Cuerpo:
{ "estado": "confirmado" }
- Respuesta exitosa: 200 OK → representación de pedido con el estado actualizado.
- Errores:
- 400 — id inválido o estado fuera de los valores definidos.
- 404 — pedido inexistente.
- 409 — transición no permitida desde el estado actual.
- Transiciones permitidas:
- pendiente → confirmado | cancelado
- confirmado → en_preparacion | cancelado
- en_preparacion → listo | cancelado
- listo → entregado
- entregado y cancelado: terminales.



Para cada endpoint listá qué se valida (campos, tipos, rangos, reglas de negocio como transiciones válidas de estado) y con qué código HTTP y mensaje en español responde cada error. Indicá en qué archivo vive cada validación.

- Qué revisé: que cada error del contrato tuviera validación, archivo, código HTTP y mensaje en español, y que formato y negocio estuvieran en la capa correcta.
- Qué corregí y por qué: [ej. incorporé la carpeta `errors/` a la estructura, porque la respuesta la usaba y no figuraba en el paso anterior].

### Paso 5 · Documento final y verificación de consistencia
- Prompt: pedí juntar todo en un solo documento y verificar que modelo, endpoints y errores fueran consistentes.
- Qué revisé: los 4 puntos abiertos que marcó la herramienta.
- Qué corregí y por qué: renombré el archivo a `docs/api-pedidos.md` (el nombre pedido) y agregué la sección 6 con el cálculo de `total` y `precio_unitario`, el manejo del stock y el formato de los errores, porque el documento no los definía y hacen falta para implementar la API.

## Una decisión que tomó el equipo (y no la IA)
Decidimos que un pedido pertenece a una sola cooperativa. La IA propuso permitir productos de varias cooperativas; elegimos lo contrario para simplificar los estados y que cada cooperativa gestione sus pedidos. El stock se descuenta al crear el pedido, en la misma transacción, y se devuelve si el pedido pasa a cancelado.

## Qué skill usaría más y por qué
Usaria mas la SKILL de debug error ya que me a ayudado a debuggear errores del stack trace y encontrar la solucion mucho mas facil y rapido