import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { crearRutasProductos } from './productos.routes';
import type { Consultar } from './productos.servicio';

function crearApp(consultar: Consultar) {
  const app = express();
  app.use(crearRutasProductos(consultar));
  return app;
}

describe('GET /productos', () => {
  it('devuelve la página de productos de la cooperativa', async () => {
    const consultar = vi.fn<Consultar>().mockResolvedValue({
      rows: [{ id: '7', nombre: 'Quinua', precio: '12.50', stock: 8 }],
    });

    const respuesta = await request(crearApp(consultar))
      .get('/productos')
      .query({ cooperativaId: 3, pagina: 2 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([{ id: 7, nombre: 'Quinua', precio: 12.5, stock: 8 }]);
    expect(consultar).toHaveBeenCalledWith(
  'SELECT id, nombre, precio, stock FROM producto WHERE cooperativa_id = $1 ORDER BY id LIMIT $2 OFFSET $3',
  [3, 20, 20],
);
  });

  it('responde 400 cuando cooperativaId falta o es inválido', async () => {
    const consultar = vi.fn<Consultar>();
    const app = crearApp(consultar);

    const sinCooperativa = await request(app).get('/productos');
    expect(sinCooperativa.status).toBe(400);
    expect(sinCooperativa.body).toEqual({ error: 'El cooperativaId es obligatorio y debe ser un entero positivo' });

    const cooperativaInvalida = await request(app).get('/productos?cooperativaId=abc');
    expect(cooperativaInvalida.status).toBe(400);
    expect(cooperativaInvalida.body).toEqual({ error: 'El cooperativaId es obligatorio y debe ser un entero positivo' });
    expect(consultar).not.toHaveBeenCalled();
  });

  it('responde 400 cuando pagina es inválida', async () => {
    const consultar = vi.fn<Consultar>();
    const respuesta = await request(crearApp(consultar))
      .get('/productos')
      .query({ cooperativaId: 3, pagina: 0 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'La pagina debe ser un entero mayor o igual a 1' });
    expect(consultar).not.toHaveBeenCalled();
  });
});
