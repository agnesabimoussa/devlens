import App from "../pages/App";
import DashboardPage from "../pages/dashboard/overview/DashboardPage";
import LoginPage from "../pages/authentication/login/LoginPage";
import SyncPage from '../pages/authentication/sync/SyncPage';
import CommentsPage from '../pages/dashboard/coments/CommentsPage';
import AccountPage from '../pages/dashboard/settings/account/AccountPage';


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
          { path: "repositories", element: <AccountPage /> },
          { path: "scopes", element: <AccountPage /> },
          { path: "preferences", element: <AccountPage /> }
        ]
      }
    ]
  },
];

export default routes;