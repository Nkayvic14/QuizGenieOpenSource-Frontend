import { useAuth } from "../context/AuthContext";

/**
 * Role-based access control component
 * Shows/hides content based on user role and permissions
 */

export const RoleGuard = ({
  children,
  allowedRoles = [],
  requireAuth = true,
  fallback = null,
}) => {
  const { user, isAuthenticated } = useAuth();

  // If authentication is required and user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return fallback;
  }

  // If no roles specified, just check authentication
  if (allowedRoles.length === 0) {
    return isAuthenticated ? children : fallback;
  }

  // Check if user has allowed role
  const hasPermission = user && allowedRoles.includes(user.role);

  return hasPermission ? children : fallback;
};

/**
 * Check if user has specific role
 */
export const useRole = () => {
  const { user, isAuthenticated } = useAuth();

  const hasRole = (roles) => {
    if (!isAuthenticated || !user) return false;

    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }

    return user.role === roles;
  };

  const isStudent = user?.role === "student";
  const isTeacher = user?.role === "teacher";
  const isAdmin = user?.role === "admin";

  // Students and Teachers have same permissions
  const canCreateQuiz = isStudent || isTeacher || isAdmin;
  const canUploadFiles = isStudent || isTeacher || isAdmin;
  const canViewAnalytics = isStudent || isTeacher || isAdmin;
  const canTakeQuiz = isStudent || isTeacher || isAdmin;

  // Admin-only permissions
  const canViewSystemAnalytics = isAdmin;
  const canFlagQuestions = isAdmin;
  const canManageUsers = isAdmin;

  return {
    user,
    hasRole,
    isStudent,
    isTeacher,
    isAdmin,
    canCreateQuiz,
    canUploadFiles,
    canViewAnalytics,
    canTakeQuiz,
    canViewSystemAnalytics,
    canFlagQuestions,
    canManageUsers,
  };
};

/**
 * Higher-order component for role-based route protection
 */
export const withRoleGuard = (Component, allowedRoles = []) => {
  return (props) => {
    const { hasRole } = useRole();
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Authentication Required
            </h2>
            <p className="text-gray-600 mb-4">
              Please log in to access this page.
            </p>
            <a
              href="/login"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              Go to Login
            </a>
          </div>
        </div>
      );
    }

    if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to access this page.
            </p>
            <a
              href="/dashboard"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
};

/**
 * Conditional rendering based on role
 */
export const IfRole = ({ roles, children, fallback = null }) => {
  const { hasRole } = useRole();
  return hasRole(roles) ? children : fallback;
};

/**
 * Show content only for admins
 */
export const AdminOnly = ({ children, fallback = null }) => {
  return (
    <IfRole roles="admin" fallback={fallback}>
      {children}
    </IfRole>
  );
};

/**
 * Show content for students and teachers only
 */
export const StudentTeacherOnly = ({ children, fallback = null }) => {
  return (
    <IfRole roles={["student", "teacher"]} fallback={fallback}>
      {children}
    </IfRole>
  );
};

/**
 * Show content only when authenticated
 */
export const AuthOnly = ({ children, fallback = null }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : fallback;
};

/**
 * Show content only when NOT authenticated
 */
export const GuestOnly = ({ children, fallback = null }) => {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : fallback;
};

export default RoleGuard;
