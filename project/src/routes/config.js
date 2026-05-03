import App from "../pages/App";
import DashboardPage from "../pages/dashboard/overview/DashboardPage";
import LoginPage from "../pages/authentication/login/LoginPage";
import SyncPage from '../pages/authentication/sync/SyncPage';
import CommentsPage from '../pages/dashboard/comments/CommentsPage';
import AccountPage from '../pages/dashboard/settings/account/AccountPage';
import RepositoriesPage from '../pages/dashboard/settings/repositories/RepositoriesPage';
import ScopesPage from '../pages/dashboard/settings/scopes/ScopesPage';

const routes = [
  { path: "/", element: <App /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/sync", element: <SyncPage /> },
  {
    path: "/dashboard",
    children: [
      { path: "overview", element: <DashboardPage /> },
      { path: "comments", element: <CommentsPage /> },
      { path: "settings",
        children: [
          { path: "account", element: <AccountPage /> },
          { path: "repositories", element: <RepositoriesPage /> },
          { path: "scopes", element: <ScopesPage /> }
        ]
      }
    ]
  },
];

export default routes;