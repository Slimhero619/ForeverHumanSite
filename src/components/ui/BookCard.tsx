import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import type { Book } from '../../types/content'

interface BookCardProps {
  book: Book
}

function BookCard({ book }: BookCardProps) {
  return (
    <motion.div
      className="flex-shrink-0 w-36 group"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="aspect-[2/3] rounded-lg overflow-hidden bg-gradient-to-br from-card to-bg border border-border mb-3 flex items-center justify-center group-hover:border-accent/40 transition-colors duration-300">
        {book.cover ? (
          <img
            src={book.cover}
            alt={book.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 p-4 text-center">
            <BookOpen size={30} className="text-accent/70" aria-hidden="true" />
            <span className="w-8 h-px bg-accent/30" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-widest text-secondary">
              Recommended
            </span>
          </div>
        )}
      </div>
      <h3 className="text-xs font-semibold text-primary leading-tight mb-1 line-clamp-2">
        {book.title}
      </h3>
      <p className="text-xs text-secondary">{book.author}</p>
    </motion.div>
  )
}

export default BookCard
