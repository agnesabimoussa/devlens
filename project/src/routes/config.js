import App from "../pages/App";
import DashboardPage from "../pages/dashboard/overview/DashboardPage";
import LoginPage from "../pages/authentication/login/LoginPage";
import SyncPage from '../pages/authentication/sync/SyncPage';
import CommentsPage from '../pages/dashboard/coments/CommentsPage';
import AccountPage from '../pages/dashboard/settings/account/AccountPage';
import RepositoriesPage from '../pages/dashboard/settings/repositories/RepositoriesPage';
import ScopesPage from '../pages/dashboard/settings/scopes/ScopesPage';
import PreferencesPage from '../pages/dashboard/settings/preferences/PreferencesPage';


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
          // default path of settings
          { path: "account", element: <AccountPage /> },
          { path: "repositories", element: <RepositoriesPage /> },
          { path: "scopes", element: <ScopesPage /> },
          { path: "preferences", element: <PreferencesPage /> }
        ]
      }
    ]
  },
];

export default routes;