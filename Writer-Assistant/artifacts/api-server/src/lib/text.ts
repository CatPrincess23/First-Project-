const ENTITY_MAP: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&#x2F;": "/",
};

export function decodeEntities(text: string): string {
  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39|#x27|#x2F);/g, (m) => ENTITY_MAP[m] ?? m)
    .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(parseInt(c, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, c) => String.fromCharCode(parseInt(c, 16)));
}

// `[^<>]*` (not `[^>]+`) keeps tag stripping linear: with `[^>]+`, a run of
// unmatched "<" characters made every match attempt scan to the end of the
// string, so one large document could block the server for minutes.
export function countWords(text: string): number {
  const stripped = decodeEntities(text).replace(/<[^<>]*>/g, " ").replace(/\s+/g, " ").trim();
  return stripped ? stripped.split(/\s+/).length : 0;
}
