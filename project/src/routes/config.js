import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import SyncPage from '../pages/SyncPage';
import OverviewPage from '../pages/OverviewPage';
import TrendPage from '../pages/TrendPage';
import CommentsPage from '../pages/CommentsPage';
import TeamPage from '../pages/TeamPage';
import SyncSettings from '../pages/SyncSettings';
import SettingsPage from '../pages/SettingsPage';


const routes = [
  { path: "/", element: <LoginPage /> },
  { path: "/sync", element: <SyncPage /> },
  { path: "/dashboard", element: <DashboardPage /> },
  { path: 'dashboard/overview', elements: <DashboardPage /> },
  { path: 'dashboard/trend', elements: <TrendPage /> },
  { path: 'dashboard/comments', elements: <CommentsPage /> },
  { path: 'dashboard/team', elements: <TeamPage /> },
  { path: 'dashboard/sync-settings', elements: <SyncSettings /> },
  { path: 'dashboard/settings', elements: <SettingsPage /> }
];

export default routes;
