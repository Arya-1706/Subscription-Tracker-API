import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useUser } from './useAuth';

export function RequireAuth() {
  const { data: user, isPending, isError } = useUser();
  const location = useLocation();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Checking your session...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-danger">
          Unable to verify your session. Please refresh the page.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export function RedirectIfSignedIn() {
  const { data: user, isPending } = useUser();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}