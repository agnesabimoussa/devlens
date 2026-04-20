import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import SyncPage from '../pages/SyncPage';
import React from "react";

const routes = [
  { path: "/", element: <LoginPage /> },
  {path: "/sync", element: <SyncPage/> },
  { path: "/dashboard", element: <DashboardPage /> },
];

export default routes;
