export function interpolateTemplate(
  text: string,
  replacements: Record<string, string>
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    if (key in replacements) {
      return replacements[key]
    }
    return match
  })
}

export function buildReplacements(book: {
  child_name: string | null
  child_age: number | null
  draft_name: string | null
}): Record<string, string> {
  const replacements: Record<string, string> = {}
  if (book.child_name) {
    replacements['hero_name'] = book.child_name
    replacements['child_name'] = book.child_name
  }
  if (book.child_age) {
    replacements['hero_age'] = String(book.child_age)
    replacements['child_age'] = String(book.child_age)
  }
  if (book.draft_name) {
    replacements['book_title'] = book.draft_name
  }
  return replacements
}
