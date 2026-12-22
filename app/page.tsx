'use client'

import { useMemo, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { analyzePassword } from '@/lib/passwordAnalysis'
import { Navbar } from '@/components/Navbar'
import { Hero } from '@/components/Hero'
import { SectionHeading } from '@/components/SectionHeading'
import { PasswordInputCard } from '@/components/PasswordInputCard'
import { StrengthMeter } from '@/components/StrengthMeter'
import { ChecklistCard } from '@/components/ChecklistCard'
import { CrackTimeCard } from '@/components/CrackTimeCard'
import { PatternDetectionCard } from '@/components/PatternDetectionCard'
import { HeatmapCard } from '@/components/HeatmapCard'
import { CharacterDistributionCard } from '@/components/CharacterDistributionCard'
import { RecommendationsCard } from '@/components/RecommendationsCard'
import { GeneratorSection } from '@/components/GeneratorSection'
import { HowItWorks } from '@/components/HowItWorks'
import { LearnSection } from '@/components/LearnSection'
import { PrivacyFaq } from '@/components/PrivacyFaq'
import { Footer } from '@/components/Footer'
import { Assistant } from '@/components/Assistant'

export default function Page() {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)

  const analysis = useMemo(
    () => (password.length > 0 ? analyzePassword(password) : null),
    [password],
  )

  const useInChecker = (value: string) => {
    setPassword(value)
    document.getElementById('check')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />

        <section id="check" className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
          <SectionHeading
            number="01"
            eyebrow="Check"
            title="Analyse a password"
            intro="Type, paste an example, or generate one below. Results update as you type and never leave this device."
          />
          <PasswordInputCard
            password={password}
            onPasswordChange={setPassword}
            visible={visible}
            onVisibleChange={setVisible}
          />
        </section>

        <section id="results" className="border-y-2 border-border-strong bg-surface">
          <div className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
            <SectionHeading
              number="02"
              eyebrow="Results"
              title="Strength, patterns and crack time"
              intro="Every number below shows its working: raw entropy, itemised deductions, and the attacker speeds behind the crack-time estimates."
            />
            {analysis ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <StrengthMeter analysis={analysis} />
                  <ChecklistCard analysis={analysis} />
                </div>
                <CrackTimeCard analysis={analysis} />
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <PatternDetectionCard analysis={analysis} />
                  <HeatmapCard analysis={analysis} visible={visible} />
                </div>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <CharacterDistributionCard analysis={analysis} />
                  <RecommendationsCard analysis={analysis} />
                </div>
              </div>
            ) : (
              <div className="card p-6 sm:p-10">
                <p className="data-label">Status / no input</p>
                <p className="mt-2 font-heading text-2xl font-bold tracking-[-0.02em] text-foreground uppercase sm:text-3xl">
                  Nothing to analyse yet
                </p>
                <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">
                  Type a password in section 01, tap one of the examples, or
                  generate one in section 03 and send it to the checker.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a href="#check" className="btn-rect btn-rect-primary">
                    Go to the checker
                    <ArrowDown className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="#generate" className="btn-rect btn-rect-outline">
                    Generate a password
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="generate" className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
          <SectionHeading
            number="03"
            eyebrow="Generate"
            title="Create a strong password"
            intro="Random passwords for your password manager, or word passphrases you can actually type. Generated with cryptographic randomness, on this device."
          />
          <GeneratorSection onUseInChecker={useInChecker} />
        </section>

        <section id="how-it-works" className="border-y-2 border-border-strong bg-surface">
          <div className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
            <SectionHeading
              number="04"
              eyebrow="How scoring works"
              title="The maths, and its limits"
              intro="No mystery score: here is exactly how entropy, deductions and crack times are calculated, and what this checker cannot know."
            />
            <HowItWorks />
          </div>
        </section>

        <section id="learn" className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
          <SectionHeading
            number="05"
            eyebrow="Learn"
            title="Keep accounts safe"
            intro="A strong password is one layer. These are the habits that stop the attacks that actually work."
          />
          <LearnSection />
        </section>

        <section id="privacy" className="border-t-2 border-border-strong bg-surface">
          <div className="mx-auto max-w-7xl border-x border-border px-4 py-10 sm:px-6 sm:py-14">
            <SectionHeading
              number="06"
              eyebrow="Privacy & FAQ"
              title="Your data stays yours"
            />
            <PrivacyFaq />
          </div>
        </section>
      </main>
      <Footer />
      <Assistant />
    </div>
  )
}
