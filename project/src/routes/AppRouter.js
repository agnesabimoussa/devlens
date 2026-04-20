import React from "react";
import {Route, Routes } from "react-router-dom";
import routes from "./config";

export default function AppRouter() {
  return (
    <Routes>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
}
