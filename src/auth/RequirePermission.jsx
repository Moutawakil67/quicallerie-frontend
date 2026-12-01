import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';

export function RequirePermission({ permission, children }) {
  const { can } = useAuth();

  if (permission && !can(permission)) {
    return <Navigate to="/acces-refuse" replace />;
  }

  return children;
}
