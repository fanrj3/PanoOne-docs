// VitePress serializes this function on its own for client-side search.
export function tokenize(text: string) {
  const words = new Intl.Segmenter('zh-CN', { granularity: 'word' })
  return Array.from(words.segment(text))
    .filter(word => word.isWordLike)
    .map(word => word.segment)
}
