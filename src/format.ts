const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
export const price = (n: number) => fmt.format(Number.isFinite(n) ? n : 0)
