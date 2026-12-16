import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Producto } from '../types';

export type EstadoCarga = 'inicial' | 'cargando' | 'listo' | 'error';

export interface EstadoCatalogo {
  productos: Producto[];
  estado: EstadoCarga;
}

const estadoInicial: EstadoCatalogo = {
  productos: [],
  estado: 'inicial',
};

export const cargarProductos = createAsyncThunk<Producto[], number>(
  'catalogo/cargarProductos',
  async (cooperativaId) => {
    const respuesta = await fetch(`/api/productos?cooperativaId=${cooperativaId}`);
    if (!respuesta.ok) {
      throw new Error('No se pudieron cargar los productos');
    }

    return (await respuesta.json()) as Producto[];
  },
);

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (constructor) => {
    constructor
      .addCase(cargarProductos.pending, (estado) => {
        estado.estado = 'cargando';
      })
      .addCase(cargarProductos.fulfilled, (estado, accion) => {
        estado.productos = accion.payload;
        estado.estado = 'listo';
      })
      .addCase(cargarProductos.rejected, (estado) => {
        estado.productos = [];
        estado.estado = 'error';
      });
  },
});

export default catalogoSlice.reducer;
