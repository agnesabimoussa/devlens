import React from "react";
import {Route, Switch } from "react-router-dom";
import routes from "./config";

export default function AppRouter() {
  return (
    <Switch>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Switch>
  );
}
