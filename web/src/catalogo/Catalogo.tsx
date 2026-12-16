import estilos from './Catalogo.module.css';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { cargarProductos } from './catalogoSlice';
import TarjetaProducto from './TarjetaProducto';

interface Propiedades {
  cooperativaId: number;
}

/**
 * Muestra el catálogo de productos de una cooperativa.
 * Carga los productos al montarse y muestra «Cargando productos…», un error con
 * role="alert" o la lista de tarjetas según el estado de la carga.
 *
 * @example
 * ```tsx
 * <Catalogo cooperativaId={3} />
 * ```
 */
export default function Catalogo({ cooperativaId }: Propiedades) {
  const dispatch = useAppDispatch();
  const { productos, estado } = useAppSelector((estadoGlobal) => estadoGlobal.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos(cooperativaId));
  }, [cooperativaId, dispatch]);

  if (estado === 'inicial' || estado === 'cargando') {
    return <p className={estilos.estado}>Cargando productos…</p>;
  }

  if (estado === 'error') {
    return (
      <p className={estilos.error} role="alert">
        No se pudieron cargar los productos.
      </p>
    );
  }

  return (
    <section className={estilos.catalogo}>
      <ul className={estilos.lista}>
        {productos.map((producto) => (
          <li key={producto.id} className={estilos.item}>
            <TarjetaProducto producto={producto} />
          </li>
        ))}
      </ul>
    </section>
  );
}
