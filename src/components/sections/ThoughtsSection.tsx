import ThoughtCard from '../ui/ThoughtCard'
import SectionHeading from '../ui/SectionHeading'
import AnimatedSection from '../ui/AnimatedSection'
import { useThoughts } from '../../hooks/useThoughts'

function ThoughtsSection() {
  const { thoughts, loading, error, retry } = useThoughts()

  return (
    <div aria-labelledby="thoughts-title">
      <AnimatedSection>
        <SectionHeading
          id="thoughts-title"
          title="Latest Thoughts"
          actionLabel="View All Thoughts"
          actionHref="/thoughts"
        />
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        {loading ? (
          <div className="flex justify-center py-8" role="status" aria-label="Loading thoughts">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-card border border-border p-5 rounded-lg text-sm text-center">
            <p className="text-secondary mb-3">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="text-accent hover:text-accent-hover font-medium transition-colors cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : thoughts.length === 0 ? (
          <div className="text-secondary text-sm text-center py-8">
            No thoughts published yet.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {thoughts.slice(0, 3).map((thought) => (
              <ThoughtCard key={thought.id} thought={thought} />
            ))}
          </div>
        )}
      </AnimatedSection>
    </div>
  )
}

export default ThoughtsSection
