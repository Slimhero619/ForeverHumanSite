import { useEffect } from 'react'
import './PortraitFade.css'
import Button from '../ui/Button'
import SectionHeading from '../ui/SectionHeading'
import AnimatedSection from '../ui/AnimatedSection'
import drakePhoto from '../../assets/images/drake-forever-human.webp'

function AboutSection() {
  // Wait for the fonts above the portrait to settle before positioning a direct link.
  useEffect(() => {
    if (window.location.hash !== '#about') return
    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled && window.location.hash === '#about' && window.scrollY === 0) {
        document.getElementById('about')?.scrollIntoView({ behavior: 'instant', block: 'start' })
      }
    })
    return () => { cancelled = true }
  }, [])

  return (
    <section id="about" className="overflow-x-clip scroll-mt-16 md:scroll-mt-20 py-16 md:py-24" aria-labelledby="about-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <SectionHeading id="about-title" title="About Drake" />
        </AnimatedSection>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Text Content */}
          <AnimatedSection delay={0.1}>
            <div className="flex flex-col justify-center">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-5">
                Father. Veteran. Builder. Student of life.
              </p>
              <p className="text-secondary leading-relaxed mb-4">
                I'm Drake — a father, Air Force veteran, software engineer, and creator behind Forever Human.
              </p>
              <p className="text-secondary leading-relaxed mb-4">
                After 12 years in the military, years in tech, and a lot of life lived between discipline,
                failure, growth, fatherhood, and starting over, I realized something simple:
              </p>
              <p className="text-primary font-medium leading-relaxed mb-1 italic">
                Most of us are not broken.
              </p>
              <p className="text-primary font-medium leading-relaxed mb-4 italic">
                We're becoming.
              </p>
              <p className="text-secondary leading-relaxed mb-4">
                Forever Human was built for that process. This show is about the conversations
                we usually have in private — discipline, identity, purpose, relationships, growth,
                pressure, rebuilding, and what it really takes to become the person you keep
                saying you want to be.
              </p>
              <p className="text-primary font-medium leading-relaxed mb-1 italic">
                Not from a place of perfection.
              </p>
              <p className="text-primary font-medium leading-relaxed mb-4 italic">
                From a place of progress.
              </p>
              <p className="text-secondary leading-relaxed mb-6">
                Because being human means learning, falling short, adjusting, and still choosing to move forward.
              </p>
              <div>
                <Button href="#episodes" variant="primary" className="text-sm">
                  Explore Episodes
                </Button>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.2} className="self-center max-lg:row-start-1">
            <div className="fh-portrait">
              <img
                src={drakePhoto}
                alt="Drake smiling on a terrace in his Forever Human jersey"
                width={2048}
                height={1386}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
