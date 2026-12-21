import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import ThoughtCard from '../components/ui/ThoughtCard'
import AnimatedSection from '../components/ui/AnimatedSection'
import { useThoughts } from '../hooks/useThoughts'

function ThoughtsPage() {
  const { thoughts, loading, error, retry } = useThoughts()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  return (
    <section className="py-24 md:py-32 min-h-screen bg-bg relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <AnimatedSection>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-secondary hover:text-accent transition-colors duration-200 mb-8 group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-200" />
            Back to Home
          </Link>
        </AnimatedSection>

        {/* Header */}
        <AnimatedSection delay={0.05}>
          <div className="mb-12">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide text-primary uppercase mb-4">
              All Thoughts
            </h1>
            <div className="w-16 h-0.5 bg-accent mb-6" />
            <p className="text-secondary max-w-xl leading-relaxed">
              A collection of ideas, notes, and lessons learned on discipline, identity, and the process of becoming.
            </p>
          </div>
        </AnimatedSection>

        {/* Content */}
        <AnimatedSection delay={0.1}>
          {loading ? (
            <div className="flex justify-center py-16" role="status" aria-label="Loading thoughts">
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="bg-card border border-border p-8 rounded-lg text-center">
              <p className="text-secondary mb-4">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center px-5 py-2.5 bg-accent text-bg text-sm font-semibold rounded-sm hover:bg-accent-hover transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          ) : thoughts.length === 0 ? (
            <div className="text-secondary text-center py-16">
              No thoughts published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {thoughts.map((thought) => (
                <ThoughtCard key={thought.id} thought={thought} />
              ))}
            </div>
          )}
        </AnimatedSection>
      </div>
    </section>
  )
}

export default ThoughtsPage
