import App from "../pages/App";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import SyncPage from '../pages/SyncPage';
// import OverviewPage from '../pages/OverviewPage';
import CommentsPage from '../pages/CommentsPage';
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
      { path: "comments", element: <CommentsPage /> },
      { path: "settings", element: <SettingsPage /> }
    ]
  },
];

export default routes;