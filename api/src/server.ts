import { crearApp } from './app';

const PUERTO_POR_DEFECTO = 3000;

function puertoDesdeEntorno(): number {
  const valor = process.env.PORT;
  if (valor === undefined) {
    return PUERTO_POR_DEFECTO;
  }

  const puerto = Number(valor);
  return Number.isSafeInteger(puerto) && puerto > 0 ? puerto : PUERTO_POR_DEFECTO;
}

const puerto = puertoDesdeEntorno();

crearApp().listen(puerto, () => {
  console.log(`Servidor escuchando en el puerto ${puerto}`);
});
