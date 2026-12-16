import { configureStore } from '@reduxjs/toolkit';
import catalogo from './catalogo/catalogoSlice';

export const store = configureStore({
  reducer: {
    catalogo,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
