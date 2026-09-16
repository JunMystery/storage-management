import { useAuth } from '../context/AuthContext';

export const usePermission = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const can = (permission: string): boolean => {
    if (!user) return false;
    if (isAdmin) return true;
    const permissions = user.permissions || [];
    return permissions.includes('*') || permissions.includes(permission);
  };

  const canAny = (permissions: string[]): boolean => {
    if (!user) return false;
    if (isAdmin) return true;
    return permissions.some((p) => can(p));
  };

  const canAll = (permissions: string[]): boolean => {
    if (!user) return false;
    if (isAdmin) return true;
    return permissions.every((p) => can(p));
  };

  const isViewAllowed = (viewId: string): boolean => {
    if (!user) return false;
    if (isAdmin) return true;
    const views = user.allowed_views || [];
    if (views.length === 0) return true;
    return views.includes(viewId);
  };

  return {
    user,
    role: user?.role,
    isAdmin,
    can,
    canAny,
    canAll,
    isViewAllowed,
  };
};
