import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCustomerAuthStore } from '../../store';

interface ClientProtectedRouteProps {
  children: ReactNode;
}

export default function ClientProtectedRoute({ children }: ClientProtectedRouteProps) {
  const { isCustomerAuthenticated } = useCustomerAuthStore();
  const location = useLocation();

  if (!isCustomerAuthenticated) {
    return <Navigate to="/client/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
