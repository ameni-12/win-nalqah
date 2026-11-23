const priceFormatter = new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND' })

export const formatPrice = (amount: number) => priceFormatter.format(amount)

/** "Hergla, Sousse" — omits the governorate when it matches the city (e.g. "Tunis"). */
export const formatLocation = ({ city, governorate }: { city: string; governorate: string }) =>
  city === governorate ? city : `${city}, ${governorate}`

const monthYearFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

export const formatMonthYear = (isoDate: string) => monthYearFormatter.format(new Date(isoDate))
