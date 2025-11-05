// components/ProtectedRoute/ProtectedRoute.jsx
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
  const reduxToken = useSelector((state) => state.auth?.token);
  const token = reduxToken ?? localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    const search = new URLSearchParams({
      reason: "expired",
      from: location.pathname || "/",
    }).toString();
    return <Navigate to={`/?${search}`} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
