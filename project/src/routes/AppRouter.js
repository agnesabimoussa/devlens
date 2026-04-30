import { Route, Routes } from "react-router-dom";
import routes from "./config";

const renderRoutes = (routes) => {
  return routes.map((route) => (
    <Route key={route.path} path={route.path} element={route.element}>
      {route.children && renderRoutes(route.children)}
    </Route>
  ));
};

export default function AppRouter() {
  return (
    <Routes>
      {renderRoutes(routes)}
    </Routes>
  );
}
