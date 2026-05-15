import { Hero } from '@/components/marketing/hero'
import { DemoFlipbook } from '@/components/marketing/demo-flipbook'
import { HowItWorks } from '@/components/marketing/how-it-works'
import { PricingCards } from '@/components/marketing/pricing-cards'

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <DemoFlipbook />
      <PricingCards />
    </>
  )
}
