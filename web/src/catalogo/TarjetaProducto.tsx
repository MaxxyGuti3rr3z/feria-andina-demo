import type { Producto } from '../types';
import estilos from './TarjetaProducto.module.css';

interface Propiedades {
  producto: Producto;
}

const formatearPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

/**
 * Muestra el nombre de un producto como encabezado, su precio en pesos
 * argentinos y su stock. Con stock 0 muestra «Sin stock» y omite el precio.
 *
 * @example
 * ```tsx
 * <TarjetaProducto producto={{ id: 1, nombre: 'Quinua', precio: 12.5, stock: 8 }} />
 * ```
 */
export default function TarjetaProducto({ producto }: Propiedades) {
  return (
    <article className={estilos.tarjeta}>
      <h3 className={estilos.nombre}>{producto.nombre}</h3>
      {producto.stock === 0 ? (
        <p className={estilos.sinStock}>Sin stock</p>
      ) : (
        <>
          <p className={estilos.precio}>{formatearPrecio.format(producto.precio)}</p>
          <p className={estilos.stock}>Stock: {producto.stock}</p>
        </>
      )}
    </article>
  );
}
