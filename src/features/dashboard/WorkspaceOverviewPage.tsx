import { ContinueLearningSection } from '@/features/dashboard/components/ContinueLearningSection';
import { ExploreSubjectsSection } from '@/features/dashboard/components/ExploreSubjectsSection';
import { LearningOverview } from '@/features/dashboard/components/LearningOverview';
import { QuickActions } from '@/features/dashboard/components/QuickActions';
import { TutorEntryCard } from '@/features/dashboard/components/TutorEntryCard';
import { WelcomeSection } from '@/features/dashboard/components/WelcomeSection';

export function WorkspaceOverviewPage() {
  return (
    <div className="space-y-8">
      <WelcomeSection />

      <TutorEntryCard />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ContinueLearningSection />
        <ExploreSubjectsSection />
      </div>

      <QuickActions />

      <LearningOverview />
    </div>
  );
}
