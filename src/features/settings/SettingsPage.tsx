import { Settings } from 'lucide-react';
import { PlaceholderPage } from '@/components/ui/PlaceholderPage';

export function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      badgeText="Preferences"
      icon={Settings}
      description="Manage your learning preferences, theme, and accessibility options."
    >
      <p className="text-xs leading-relaxed text-text-muted">
        Route: <code className="font-mono text-text">/workspace/settings</code>. Profile and account
        settings will be expanded as onboarding and authentication are introduced.
      </p>
    </PlaceholderPage>
  );
}
