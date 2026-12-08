export function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, "_");
}

function camelToSnake(field: string): string {
  return field.replace(/([A-Z])/g, "_$1").toLowerCase();
}

/**
 * Map internal import fields to CSV headers (exact id, snake_case, or aliases).
 */
export function buildDefaultColumnMapping<T extends string>(
  headers: string[],
  fields: readonly T[],
  aliases: Partial<Record<T, string[]>> = {},
): Partial<Record<T, string>> {
  const byNormalized = new Map<string, string>();
  for (const header of headers) {
    byNormalized.set(normalizeHeader(header), header);
    byNormalized.set(header.toLowerCase(), header);
    byNormalized.set(header.trim(), header);
  }

  const mapping = {} as Partial<Record<T, string>>;

  for (const field of fields) {
    const candidates = [
      field,
      field.toLowerCase(),
      camelToSnake(field),
      ...(aliases[field] ?? []),
    ];

    let match: string | undefined;
    for (const candidate of candidates) {
      match = byNormalized.get(candidate) ?? byNormalized.get(normalizeHeader(candidate));
      if (match) break;
    }

    if (match) {
      mapping[field] = match;
    }
  }

  return mapping;
}