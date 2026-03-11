import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import PageWrapper from '@/components/layout/PageWrapper'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import Spinner from '@/components/ui/Spinner'

const HomePage = lazy(() => import('@/pages/HomePage'))
const ExplorePage = lazy(() => import('@/pages/ExplorePage'))
const AgentDetailPage = lazy(() => import('@/pages/AgentDetailPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const CommunityPage = lazy(() => import('@/pages/CommunityPage'))
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const DeployPage = lazy(() => import('@/pages/DeployPage'))
const ModelsPage = lazy(() => import('@/pages/ModelsPage'))
const ModelDetailPage = lazy(() => import('@/pages/ModelDetailPage'))
const CategoryPage = lazy(() => import('@/pages/CategoryPage'))
const ChallengesPage = lazy(() => import('@/pages/ChallengesPage'))
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const AdminPage = lazy(() => import('@/pages/AdminPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const ProjectBoardPage = lazy(() => import('@/pages/ProjectBoardPage'))
const ProjectDetailPage = lazy(() => import('@/pages/ProjectDetailPage'))
const PostProjectPage = lazy(() => import('@/pages/PostProjectPage'))

function Wrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><Spinner /></div>}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <PageWrapper />,
    children: [
      { index: true, element: <Wrap><HomePage /></Wrap> },
      { path: 'explore', element: <Wrap><ExplorePage /></Wrap> },
      { path: 'agents/:id', element: <Wrap><AgentDetailPage /></Wrap> },
      { path: 'login', element: <Wrap><LoginPage /></Wrap> },
      { path: 'register', element: <Wrap><RegisterPage /></Wrap> },
      { path: 'community', element: <Wrap><CommunityPage /></Wrap> },
      { path: 'leaderboard', element: <Wrap><LeaderboardPage /></Wrap> },
      { path: 'profile/:username', element: <Wrap><ProfilePage /></Wrap> },
      { path: 'models', element: <Wrap><ModelsPage /></Wrap> },
      { path: 'models/:slug', element: <Wrap><ModelDetailPage /></Wrap> },
      { path: 'categories/:slug', element: <Wrap><CategoryPage /></Wrap> },
      { path: 'challenges', element: <Wrap><ChallengesPage /></Wrap> },
      { path: 'projects', element: <Wrap><ProjectBoardPage /></Wrap> },
      { path: 'projects/:id', element: <Wrap><ProjectDetailPage /></Wrap> },
      // Protected routes
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'deploy', element: <Wrap><DeployPage /></Wrap> },
          { path: 'projects/new', element: <Wrap><PostProjectPage /></Wrap> },
          { path: 'notifications', element: <Wrap><NotificationsPage /></Wrap> },
          { path: 'dashboard', element: <Wrap><DashboardPage /></Wrap> },
          { path: 'admin', element: <Wrap><AdminPage /></Wrap> },
        ],
      },
      { path: '*', element: <Wrap><NotFoundPage /></Wrap> },
    ],
  },
])
