import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";

const routes = [
  { path: "/", element: <LoginPage /> },
  { path: "/dashboard", element: <DashboardPage /> },
];

export default routes;
