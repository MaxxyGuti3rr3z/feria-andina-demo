import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Producto } from '../types';
import TarjetaProducto from './TarjetaProducto';

const producto: Producto = { id: 1, nombre: 'Quinua', precio: 12.5, stock: 8 };
const precioEsperado = /\$\s*12,50/;

afterEach(cleanup);

describe('TarjetaProducto', () => {
  it('muestra el nombre como encabezado de nivel 3', () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByRole('heading', { name: 'Quinua', level: 3 })).toBeTruthy();
  });

  it('muestra el precio en pesos y el stock cuando hay stock', () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByText(precioEsperado)).toBeTruthy();
    expect(screen.getByText(/Stock: 8/)).toBeTruthy();
  });

  it('muestra "Sin stock" y no muestra el precio cuando el stock es 0', () => {
    render(<TarjetaProducto producto={{ ...producto, stock: 0 }} />);

    expect(screen.getByText('Sin stock')).toBeTruthy();
    expect(screen.queryByText(precioEsperado)).toBeNull();
  });
});
