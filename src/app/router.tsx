import type { RouteObject } from 'react-router-dom';
import { NotFoundPage } from '@/app/NotFoundPage';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { WorkspaceLayout } from '@/app/layouts/WorkspaceLayout';
import { WorkspaceOverviewPage } from '@/features/dashboard/WorkspaceOverviewPage';
import { BinarySearchTutorPage } from '@/features/binary-search/pages/BinarySearchTutorPage';
import { CustomPlaygroundPage } from '@/features/binary-search/pages/CustomPlaygroundPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { MaterialsPage } from '@/features/materials/MaterialsPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { PathwayDetailPage } from '@/features/pathways/pages/PathwayDetailPage';
import { PathwaysPage } from '@/features/pathways/pages/PathwaysPage';
import { PracticePage } from '@/features/practice/pages/PracticePage';
import { ProgressPage } from '@/features/progress/ProgressPage';
import { LibraryPage } from '@/features/resources/pages/LibraryPage';
import { SavedResourcesPage } from '@/features/resources/pages/SavedResourcesPage';
import { VideoCoursesPage } from '@/features/resources/pages/VideoCoursesPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { LearningSpaceLayout } from '@/features/space/components/LearningSpaceLayout';
import { LearningHistoryPage } from '@/features/space/pages/LearningHistoryPage';
import { RevisionSpacePage } from '@/features/space/pages/RevisionSpacePage';
import { SavedExplanationsPage } from '@/features/space/pages/SavedExplanationsPage';
import { SpaceNotesPage } from '@/features/space/pages/SpaceNotesPage';
import { SpaceOverviewPage } from '@/features/space/pages/SpaceOverviewPage';
import { StudyCollectionsPage } from '@/features/space/pages/StudyCollectionsPage';
import { SubjectDetailPage } from '@/features/subjects/pages/SubjectDetailPage';
import { SubjectsPage } from '@/features/subjects/pages/SubjectsPage';
import { TutorPage } from '@/features/tutor/TutorPage';

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/workspace',
    element: <WorkspaceLayout />,
    children: [
      { index: true, element: <WorkspaceOverviewPage /> },
      { path: 'tutor', element: <TutorPage /> },
      { path: 'binary-search', element: <BinarySearchTutorPage /> },
      { path: 'binary-search/playground', element: <CustomPlaygroundPage /> },
      { path: 'pathways', element: <PathwaysPage /> },
      { path: 'pathways/:pathwayId', element: <PathwayDetailPage /> },
      { path: 'subjects', element: <SubjectsPage /> },
      { path: 'subjects/:subjectId', element: <SubjectDetailPage /> },
      { path: 'practice', element: <PracticePage /> },
      {
        path: 'space',
        element: <LearningSpaceLayout />,
        children: [
          { index: true, element: <SpaceOverviewPage /> },
          { path: 'notes', element: <SpaceNotesPage /> },
          { path: 'explanations', element: <SavedExplanationsPage /> },
          { path: 'collections', element: <StudyCollectionsPage /> },
          { path: 'revision', element: <RevisionSpacePage /> },
          { path: 'history', element: <LearningHistoryPage /> },
        ],
      },
      { path: 'saved', element: <SavedResourcesPage /> },
      { path: 'materials', element: <MaterialsPage /> },
      { path: 'library', element: <LibraryPage /> },
      { path: 'video-courses', element: <VideoCoursesPage /> },
      { path: 'notes', element: <NotesPage /> },
      { path: 'progress', element: <ProgressPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
