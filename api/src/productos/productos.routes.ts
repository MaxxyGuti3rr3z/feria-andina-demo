import { Router } from 'express';
import { consultarEnBase, listarProductos, type Consultar } from './productos.servicio';

function enteroPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
    return null;
  }

  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

export function crearRutasProductos(consultar: Consultar = consultarEnBase): Router {
  const router = Router();

  router.get('/productos', async (req, res) => {
    const cooperativaId = enteroPositivo(req.query.cooperativaId);
    if (cooperativaId === null) {
      res.status(400).json({ error: 'El cooperativaId es obligatorio y debe ser un entero positivo' });
      return;
    }

    const pagina = req.query.pagina === undefined ? 1 : enteroPositivo(req.query.pagina);
    if (pagina === null) {
      res.status(400).json({ error: 'La pagina debe ser un entero mayor o igual a 1' });
      return;
    }

    try {
      const productos = await listarProductos(cooperativaId, pagina, consultar);
      res.json(productos);
    } catch {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  });

  return router;
}
