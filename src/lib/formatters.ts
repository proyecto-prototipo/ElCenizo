const moneyCache = new Map<string, Intl.NumberFormat>()

function getCurrencyFormatter(currency: string, locale: string) {
  const key = `${locale}:${currency}`
  const cached = moneyCache.get(key)
  if (cached) {
    return cached
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  moneyCache.set(key, formatter)
  return formatter
}

export function formatMoney(value: number, currency = 'PEN', locale = 'es-PE'): string {
  return getCurrencyFormatter(currency, locale).format(value)
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions, locale = 'es-PE'): string {
  return new Intl.NumberFormat(locale, options).format(value)
}

export function formatDate(value: string | number | Date, options?: Intl.DateTimeFormatOptions, locale = 'es-PE'): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  // If dateStyle or timeStyle is present, we cannot mix with individual date components
  if (options?.dateStyle || options?.timeStyle) {
    return new Intl.DateTimeFormat(locale, options).format(date)
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  })

  return formatter.format(date)
}