/** Parse a signed base-10 integer from a route parameter. */
export function parseInteger(raw: string | string[] | undefined): number {
  const text = Array.isArray(raw) ? raw[0] : raw;
  if (text == null || !/^[+-]?\d+$/.test(text.trim())) {
    throw new Error(`Invalid route integer: ${text ?? ''}`);
  }
  return Number.parseInt(text.trim(), 10);
}
