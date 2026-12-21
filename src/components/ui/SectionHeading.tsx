import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SectionHeadingProps {
  id?: string
  title: string
  actionLabel?: string
  actionHref?: string
  /** When true, the action link opens in a new tab with rel="noopener noreferrer" */
  actionExternal?: boolean
}

function SectionHeading({ id, title, actionLabel, actionHref, actionExternal }: SectionHeadingProps) {
  const isInternalRoute =
    Boolean(actionHref) &&
    !actionExternal &&
    actionHref!.startsWith('/') &&
    !actionHref!.startsWith('//') &&
    !actionHref!.includes('#')

  const linkClasses =
    'flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover transition-colors duration-200 whitespace-nowrap shrink-0'

  return (
    <div className="flex items-center justify-between gap-4 mb-8">
      <h2 id={id} className="font-display text-2xl md:text-3xl tracking-wide uppercase text-primary">
        {title}
      </h2>
      {actionLabel && actionHref && (
        isInternalRoute ? (
          <Link to={actionHref} className={linkClasses}>
            {actionLabel}
            <ArrowRight size={14} />
          </Link>
        ) : (
          <a
            href={actionHref}
            className={linkClasses}
            {...(actionExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {actionLabel}
            <ArrowRight size={14} />
          </a>
        )
      )}
    </div>
  )
}

export default SectionHeading

