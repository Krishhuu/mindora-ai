import { EcosystemSection } from '@/features/landing/components/EcosystemSection';
import { FinalCtaSection } from '@/features/landing/components/FinalCtaSection';
import { HeroSection } from '@/features/landing/components/HeroSection';
import { LearningProblemSection } from '@/features/landing/components/LearningProblemSection';
import { MeetTutorSection } from '@/features/landing/components/MeetTutorSection';
import { ProductShowcaseSection } from '@/features/landing/components/ProductShowcaseSection';

export function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <HeroSection />
      <LearningProblemSection />
      <MeetTutorSection />
      <EcosystemSection />
      <ProductShowcaseSection />
      <FinalCtaSection />
    </div>
  );
}
