export function normalizeBarcode(raw: string): string {
  let cleaned = "";

  for (const char of raw) {
    const code = char.charCodeAt(0);
    if (code >= 32 && code !== 127) {
      cleaned += char;
    }
  }

  return cleaned.trim();
}

export function isValidBarcode(code: string): boolean {
  return normalizeBarcode(code).length >= 3;
}
