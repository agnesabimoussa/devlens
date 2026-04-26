import App from "../pages/App";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import SyncPage from '../pages/SyncPage';
// import OverviewPage from '../pages/OverviewPage';
import TrendPage from '../pages/TrendPage';
import CommentsPage from '../pages/CommentsPage';
import TeamPage from '../pages/TeamPage';
import SyncSettings from '../pages/SyncSettings';
import SettingsPage from '../pages/SettingsPage';


const routes = [
  { path: "/", element: <App /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/sync", element: <SyncPage /> },
  {
    path: "/dashboard",
    element: <DashboardPage />,
    children: [
      { path: "overview", element: <DashboardPage /> },
      { path: "trend", element: <TrendPage /> },
      { path: "comments", element: <CommentsPage /> },
      { path: "team", element: <TeamPage /> },
      { path: "sync-settings", element: <SyncSettings /> },
      { path: "settings", element: <SettingsPage /> }
    ]
  },
];

export default routes;