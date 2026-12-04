export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total de una lista de items del carrito, aplicando descuentos opcionales
 * y redondeando el resultado a 2 decimales.
 */
export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    const subtotal = item.precio * item.cantidad * (1 - descuento);
    total += subtotal;
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
