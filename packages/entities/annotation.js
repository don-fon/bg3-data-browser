// Keep the same readable text and literal placeholders in code and search.
export function annotationText(text) {
  return text?.replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "").trim();
}
