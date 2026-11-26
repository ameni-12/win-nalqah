import { CategoriesSection } from './CategoriesSection'
import { FeaturedShopsSection } from './FeaturedShopsSection'
import { HeroSection } from './HeroSection'
import { HowItWorksSection } from './HowItWorksSection'
import { PopularProductsSection } from './PopularProductsSection'
import { SellerCtaSection } from './SellerCtaSection'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedShopsSection />
      <PopularProductsSection />
      <HowItWorksSection />
      <SellerCtaSection />
    </>
  )
}
