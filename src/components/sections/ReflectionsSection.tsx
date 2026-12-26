import { useEffect } from 'react'
import { ArrowUpRight } from 'lucide-react'
import AnimatedSection from '../ui/AnimatedSection'

const questionnaire = 'https://forms.cloud.microsoft/r/UYiZ5eiAh5'

const reflections = [
  {
    topic: 'Knowing when to help',
    text: 'Give everyone a chance. Guide them and offer help when asked or when it is obvious someone is stuck.',
  },
  {
    topic: 'Seeing more',
    text: 'Key takeaway for me was the continued point to "widen your gaze". This can be applied personally and professionally.',
  },
  {
    topic: 'Under pressure',
    text: 'Your ability to navigate challenges with a level head and keep morale high made a lasting impact on me, and it’s a mindset I continue to carry forward.',
  },
]

function ReflectionsSection() {
  // A shared link can arrive before React has mounted the fragment target.
  useEffect(() => {
    if (window.location.hash === '#reflections') {
      document.getElementById('reflections')?.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }, [])

  return (
    <section
      id="reflections"
      className="scroll-mt-20 border-y border-border bg-card/55 py-12 md:py-20"
      aria-labelledby="reflections-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="grid gap-7 lg:grid-cols-5 lg:gap-16 items-center">
            <div className="lg:col-span-2">
              <p className="text-accent uppercase text-xs font-semibold tracking-[0.2em] mb-3">
                In their words
              </p>
              <h2 id="reflections-title" className="font-display text-4xl sm:text-5xl tracking-wide">
                What stayed with them
              </h2>
              <p className="text-secondary leading-relaxed max-w-lg mt-4">
                I asked people I served and worked with what they remembered about me as a leader.
                Here’s what they told me.
              </p>
            </div>
            <blockquote className="lg:col-span-3 pl-5 md:pl-8 border-l-2 border-accent">
              <p className="text-xl md:text-2xl xl:text-3xl leading-snug tracking-tight text-pretty">
                “You had a certain vibe about you that made things easy to talk about and everyone had a great level of respect for you.”
              </p>
            </blockquote>
          </div>
        </AnimatedSection>

        <div className="grid gap-7 md:grid-cols-3 md:gap-9 lg:gap-12 mt-9 md:mt-14">
          {reflections.map(({ topic, text }) => (
            <AnimatedSection key={topic}>
              <figure className="pt-5 border-t border-white/15">
                <figcaption className="text-accent font-display tracking-wider text-xl">
                  {topic}
                </figcaption>
                <blockquote className="mt-2 text-base leading-relaxed text-white/90 text-pretty">
                  <p>“{text}”</p>
                </blockquote>
              </figure>
            </AnimatedSection>
          ))}
        </div>

        <div className="mt-9 md:mt-12 pt-7 border-t border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="font-medium text-lg">Did we serve or work together?</p>
            <p className="mt-1 text-secondary text-sm leading-relaxed">
              I’d love to hear what you remember. You decide whether I can share your words.
            </p>
          </div>
          <a
            href={questionnaire}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex self-start sm:self-center shrink-0 items-center gap-2 rounded-sm bg-accent px-5 py-3 text-sm font-semibold hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
          >
            <span className="text-bg">Share a memory<span className="sr-only"> (opens Microsoft Forms in a new tab)</span></span>
            <ArrowUpRight size={17} className="text-bg" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default ReflectionsSection
