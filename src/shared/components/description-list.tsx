import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

/**
 * Daftar label–nilai untuk tampilan detail (dua kolom mulai layar kecil).
 *
 *   <DescriptionList items={[{ label: 'Username', value: user.username }, …]} />
 */
export function DescriptionList({
  items,
  labelWidth = '10rem',
  className,
}: {
  items: { label: ReactNode; value: ReactNode; hidden?: boolean }[]
  labelWidth?: string
  className?: string
}) {
  return (
    <dl
      className={cn('grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[var(--dl-label)_1fr]', className)}
      style={{ '--dl-label': labelWidth } as React.CSSProperties}
    >
      {items
        .filter((item) => !item.hidden)
        .map((item, i) => (
          <div key={i} className="contents">
            <dt className="text-muted-foreground">{item.label}</dt>
            <dd className="font-medium break-words">{item.value}</dd>
          </div>
        ))}
    </dl>
  )
}
