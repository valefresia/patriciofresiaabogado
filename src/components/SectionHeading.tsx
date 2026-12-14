type SectionHeadingProps = {
  eyebrow: string
  title: string
  description?: string
  level?: 'h1' | 'h2'
}

export function SectionHeading({ eyebrow, title, description, level = 'h2' }: SectionHeadingProps) {
  const Heading = level
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
    </div>
  )
}
