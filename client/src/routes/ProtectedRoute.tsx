import {Navigate, Outlet, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import type {Role} from "../types/auth";

export default function protectedRoute({allowedRole}:{allowedRole:Role}) {
    const {user,loading} = useAuth();
    const location=useLocation();

    if(loading) return <div className="p-8">Checking login...</div>;

    if(!user) return <Navigate to="/" replace />;

    if(user.role!==allowedRole) return <Navigate to={`/${user.role}`} replace />;

    if(user.mustChangePassword && location.pathname!=='/change-password') {
        return <Navigate to="/change-password" replace />;
}
return <Outlet />;
}