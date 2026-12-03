export const TASA_IMPUESTO = 0.08

export function formatearMoneda(valor: number): string {
  return `$${valor.toFixed(2)}`
}

export function calcularResumen(subtotal: number) {
  const impuestos = subtotal * TASA_IMPUESTO
  return { subtotal, impuestos, total: subtotal + impuestos }
}
