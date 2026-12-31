import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import {
  RequireAuth,
  RedirectIfSignedIn,
} from './features/auth/RequireAuth';

import { AppShell } from './components/layout/AppShell';

import { LandingPage } from './features/landing/LandingPage';

import { Skeleton } from './components/ui/Skeleton';

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);

const SubscriptionPage = lazy(() =>
  import('./features/subscriptions/SubscriptionPage').then((module) => ({
    default: module.SubscriptionPage,
  })),
);

const CalendarPage = lazy(() =>
  import('./features/calendar/CalendarPage').then((module) => ({
    default: module.CalendarPage,
  })),
);

const BudgetPage = lazy(() =>
  import('./features/budget/BudgetPage').then((module) => ({
    default: module.BudgetPage,
  })),
);

const TrialsPage = lazy(() =>
  import('./features/trials/TrialsPage').then((module) => ({
    default: module.TrialsPage,
  })),
);

const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
);

const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((module) => ({
    default: module.PrivacyPage,
  })),
);

const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((module) => ({
    default: module.TermsPage,
  })),
);

const SignUp = lazy(() => import('./pages/SignUp'));
const SignIn = lazy(() => import('./pages/SignIn'));

const Kit = lazy(() => import('./pages/Kit'));

function PageLoader() {
  return (
    <div className="min-h-[50vh] p-6">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="mt-6 h-32 w-full rounded-2xl" />
      <Skeleton className="mt-4 h-32 w-full rounded-2xl" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-3xl font-bold text-fg">404</h1>

      <p className="mt-2 text-muted">
        Page not found.
      </p>
    </div>
  );
}

const appPages = (
  <>
    <Route index element={<DashboardPage />} />
    <Route path="subscriptions" element={<SubscriptionPage />} />
    <Route path="calendar" element={<CalendarPage />} />
    <Route path="budget" element={<BudgetPage />} />
    <Route path="trials" element={<TrialsPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </>
);

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route element={<RedirectIfSignedIn />}>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/app" element={<AppShell mode="app" />}>
            {appPages}
          </Route>
        </Route>

        <Route path="/demo" element={<AppShell mode="demo" />}>
          {appPages}
        </Route>

        <Route
          path="/dashboard"
          element={<Navigate to="/app" replace />}
        />

        {import.meta.env.DEV && (
          <Route path="/kit" element={<Kit />} />
        )}

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;