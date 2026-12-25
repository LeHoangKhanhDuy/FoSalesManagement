export function splitQuantity(value: number, packSize: number) {
  return { cartonQty: Math.floor(value / packSize), looseQty: value % packSize }
}
