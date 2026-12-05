/** Local-only operation IDs. No identifier or form data is sent to measurement services. */
const memory = new Set<string>();
export function firstOutcome(name: string, id: unknown): boolean {
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return false;
  const key = `usterka.outcome.${name}.${id}`;
  if (memory.has(key)) return false;
  memory.add(key);
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
  } catch { /* A denied storage API still retains in-page deduplication. */ }
  return true;
}
export function measurementHostAllowed(origin: string) {
  return (origin === 'https://www.usterka.net' || origin === 'https://usterka.net') &&
    new URLSearchParams(location.search).get('measurement_test') !== '1';
}
