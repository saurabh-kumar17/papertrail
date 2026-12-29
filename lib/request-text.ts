type TextResult<Name extends string> =
  | { ok: true; values: Record<Name, string> }
  | { ok: false; error: string };

/** Checks that each named field is present as non-empty text, and trims it. */
export function requiredText<Name extends string>(
  body: unknown,
  names: Name[],
): TextResult<Name> {
  const fields = (body ?? {}) as Record<string, unknown>;
  const values = {} as Record<Name, string>;
  for (const name of names) {
    const value = fields[name];
    if (typeof value !== "string" || value.trim() === "") {
      return { ok: false, error: `${name} is required.` };
    }
    values[name] = value.trim();
  }
  return { ok: true, values };
}
