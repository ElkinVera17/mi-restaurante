export function formatoMoneda(valor: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(valor)
}

export function variacionPorcentual(actual: number, anterior: number): number | null {
  if (anterior === 0) return null
  return ((actual - anterior) / anterior) * 100
}

export function fechaLocalISO(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

export function formatoFechaCorta(fecha: string): string {
  return new Intl.DateTimeFormat('es-EC', { weekday: 'short' }).format(new Date(`${fecha}T12:00:00`)).replace('.', '')
}
