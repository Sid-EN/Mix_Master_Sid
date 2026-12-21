export interface Source {
  name: string
  url: string
}

/** 資料出處。只在資料本身附有來源時顯示。 */
export default function SourceLinks({ sources, className = '' }: { sources?: Source[]; className?: string }) {
  if (!sources || sources.length === 0) return null
  return (
    <p className={`font-mono text-xs text-text-muted leading-relaxed ${className}`}>
      來源：
      {sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && '、'}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-neon-cyan underline underline-offset-2">
            {s.name}
          </a>
        </span>
      ))}
    </p>
  )
}