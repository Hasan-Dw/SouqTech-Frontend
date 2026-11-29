import { Hero } from '../components/home/Hero'
import { BrandStrip } from '../components/home/BrandStrip'
import { CategorySection } from '../components/home/CategorySection'
import { FeaturedSection } from '../components/home/FeaturedSection'
import { CompareSection } from '../components/home/CompareSection'
import { DeviceFinder } from '../components/home/DeviceFinder'
import { NetworkSection } from '../components/home/NetworkSection'
import { ClosingSection } from '../components/home/ClosingSection'
import { useSmoothScroll } from '../lib/hooks/useSmoothScroll'

export function HomePage() {
  useSmoothScroll()

  return (
    <>
      <Hero />
      <BrandStrip />
      <CategorySection />
      <FeaturedSection />
      <CompareSection />
      <DeviceFinder />
      <NetworkSection />
      <ClosingSection />
    </>
  )
}
