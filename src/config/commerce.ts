/** Commerce rules shared by cart, checkout and (mocked) order pricing. Amounts in TND. */
export const DELIVERY_FEE = 7
export const FREE_DELIVERY_THRESHOLD = 150
/** Per line, to keep made-to-order quantities sensible. */
export const MAX_LINE_QUANTITY = 10

export const deliveryFeeFor = (subtotal: number, fulfilment: 'delivery' | 'pickup') =>
  fulfilment === 'pickup' || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

export const TUNISIAN_GOVERNORATES = [
  'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili',
  'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse',
  'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan',
] as const
