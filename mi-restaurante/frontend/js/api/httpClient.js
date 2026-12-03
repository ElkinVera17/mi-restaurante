import { BASES } from '../config.js';
export async function solicitar({ servidor, formato = 'json', metodo, ruta, datos }) {
  const url = new URL(ruta, BASES[servidor]);
  if (formato) url.searchParams.set('formato', formato);
  const opciones = { method: metodo };
  if (datos !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json' };
    opciones.body = JSON.stringify(datos);
  }
  const respuesta = await fetch(url, opciones);
  const texto = await respuesta.text();
  return { metodo, url: String(url), estado: respuesta.status, texto };
}
