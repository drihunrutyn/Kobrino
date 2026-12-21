/**
 * Формирует URL музейной QR-таблички с UTM-метками ДО хэша маршрута
 * (иначе аналитика и серверы не увидят параметры после `#`).
 */
export function plaqueUrl(
  hash: string,
  campaign: string,
  origin: string = typeof window !== 'undefined' ? window.location.origin : '',
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/'
): string {
  const safeHash = hash.startsWith('#') ? hash : `#${hash}`;
  const params = new URLSearchParams({
    utm_source: 'qr',
    utm_medium: 'plaque',
    utm_campaign: campaign,
  });
  return `${origin}${pathname}?${params.toString()}${safeHash}`;
}
