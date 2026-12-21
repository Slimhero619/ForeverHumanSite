import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Episode } from '../../types/content'

interface EpisodeCardProps {
  episode: Episode
}

function EpisodeCard({ episode }: EpisodeCardProps) {
  const isExternal = episode.youtubeUrl.startsWith('http')

  return (
    <motion.article
      className="group bg-card rounded-lg overflow-hidden border border-border hover:border-accent/40 transition-colors duration-300"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <a
        href={episode.youtubeUrl}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        aria-label={`Watch ${episode.title} on YouTube`}
        className="flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="relative aspect-video overflow-hidden">
          <img
            src={episode.thumbnail}
            alt={episode.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
          {episode.duration && (
            <span className="absolute bottom-2 right-2 bg-bg/80 backdrop-blur-sm text-primary text-[11px] font-medium px-2 py-0.5 rounded-sm">
              {episode.duration}
            </span>
          )}
        </div>

        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-semibold text-base leading-snug text-primary mb-2 line-clamp-2 group-hover:text-accent transition-colors">
            {episode.title}
          </h3>
          <p className="text-sm text-secondary line-clamp-2 mb-4 flex-1">
            {episode.description}
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent group-hover:text-accent-hover transition-colors duration-200 mt-auto">
            Watch Episode
            <ArrowUpRight size={14} aria-hidden="true" />
          </span>
        </div>
      </a>
    </motion.article>
  )
}

export default EpisodeCard
