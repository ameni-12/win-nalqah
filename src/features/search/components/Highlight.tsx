/** Lowercases and strips accents without trimming, keeping indexes aligned with the source for Latin text. */
const fold = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Emphasises the first accent-insensitive occurrence of `query` in `text`. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const needle = fold(query.trim())
  const haystack = fold(text)
  const index = needle ? haystack.indexOf(needle) : -1

  // Folding can change length for unusual characters; fall back to plain text then.
  if (index < 0 || haystack.length !== text.length) return <>{text}</>

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-amber/40 px-0.5 text-inherit">{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  )
}
