import express, { type Express } from 'express';
import { crearRutasProductos } from './productos/productos.routes';

export function crearApp(): Express {
  const aplicacion = express();
  aplicacion.use(express.json());
  aplicacion.use('/api', crearRutasProductos());
  return aplicacion;
}
