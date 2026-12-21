import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Route guard.
 *  - "admin": admins only (others → login or /unauth-page)
 *  - "user":  signed-in shoppers only (account pages)
 *  - "guest": signed-out only (login/register)
 *  - "shop":  anyone (admins too, so "View store" shows the real storefront)
 */
function CheckAuth({ require: mode, children }) {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";
  const home = isAdmin ? "/admin/dashboard" : "/shop/home";

  if (mode === "guest" && isAuthenticated) {
    return <Navigate to={location.state?.from || home} replace />;
  }
  if ((mode === "admin" || mode === "user") && !isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location.pathname + location.search }} replace />;
  }
  if (mode === "admin" && !isAdmin) {
    return <Navigate to="/unauth-page" replace />;
  }
  // Admins have no shopper account page; send them back to their dashboard.
  if (mode === "user" && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

export default CheckAuth;
