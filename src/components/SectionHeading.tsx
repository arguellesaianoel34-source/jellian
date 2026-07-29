import { Reveal } from './Reveal'

interface SectionHeadingProps {
  eyebrow: string
  title: string
}

export function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-brand">
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl font-normal tracking-tight text-ink sm:text-5xl">
        {title}
      </h2>
      <span aria-hidden className="mx-auto mt-5 block h-px w-12 bg-brand/60" />
    </Reveal>
  )
}
