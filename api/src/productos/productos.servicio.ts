import { Pool } from 'pg';

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

type FilaProducto = {
  id: string | number;
  nombre: string;
  precio: string | number;
  stock: number;
};

export type Consultar = (texto: string, valores: number[]) => Promise<{ rows: FilaProducto[] }>;

const LIMITE_POR_PAGINA = 20;
const pool = new Pool();

export const consultarEnBase: Consultar = (texto, valores) => pool.query<FilaProducto>(texto, valores);

/**
 * Obtiene una página de productos de una cooperativa.
 *
 * @param cooperativaId - Identificador de la cooperativa; debe ser entero positivo.
 * @param pagina - Número de página a partir de 1.
 * @param consultar - Ejecutor de la consulta SQL; se inyecta en los tests.
 * @returns Productos de la página solicitada con id, nombre, precio y stock.
 */
export async function listarProductos(
  cooperativaId: number,
  pagina: number,
  consultar: Consultar = consultarEnBase,
): Promise<Producto[]> {
  const desplazamiento = (pagina - 1) * LIMITE_POR_PAGINA;
  const resultado = await consultar(
    'SELECT id, nombre, precio, stock FROM producto WHERE cooperativa_id = $1 ORDER BY id LIMIT $2 OFFSET $3',
    [cooperativaId, LIMITE_POR_PAGINA, desplazamiento],
  );

  return resultado.rows.map((fila) => ({
    id: Number(fila.id),
    nombre: fila.nombre,
    precio: Number(fila.precio),
    stock: Number(fila.stock),
  }));
}
