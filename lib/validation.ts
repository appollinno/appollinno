const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_CHARS = 20_000;

/** Reads a JSON object body, or null if it is malformed, not an object, or too large. */
export async function readJsonObject(
  request: Request,
  maxChars = MAX_BODY_CHARS
): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length")) > maxChars) return null;
  try {
    const raw = await request.text();
    if (raw.length > maxChars) return null;
    const body: unknown = JSON.parse(raw);
    return body !== null && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Trimmed text without control characters, or null if it is empty, too long, or not a string. */
export function cleanText(value: unknown, maxLength: number, { multiline = false } = {}) {
  if (typeof value !== "string") return null;
  const text = value
    .replace(multiline ? /[^\P{Cc}\n\t]/gu : /\p{Cc}/gu, " ")
    .trim();
  return text.length > 0 && text.length <= maxLength ? text : null;
}

export function cleanEmail(value: unknown) {
  const email = cleanText(value, 254);
  return email && EMAIL_RE.test(email) ? email : null;
}
