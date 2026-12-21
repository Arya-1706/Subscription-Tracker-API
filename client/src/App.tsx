import { Navigate, Route, Routes } from 'react-router-dom';

import {
  RequireAuth,
  RedirectIfSignedIn,
} from './features/auth/RequireAuth';

import { AppShell } from './components/layout/AppShell';
import { useUser, useSignOut } from './features/auth/useAuth';

import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Kit from './pages/Kit';

function Landing() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
      <div className="text-center">
        <h1 className="text-4xl font-bold">
          Subscription Tracker
        </h1>
        <p className="mt-3 text-muted">
          Manage all your subscriptions in one place.
        </p>
      </div>
    </main>
  );
}

function Dashboard() {
  const { data: user } = useUser();
  const signOutMutation = useSignOut();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-fg">
          Hello, {user?.name}!
        </h2>
        <p className="mt-2 text-muted">
          Welcome to your Subscription Tracker dashboard.
        </p>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="text-lg font-semibold text-fg">
          Your account
        </h3>

        <p className="mt-3 text-muted">
          Name: {user?.name}
        </p>

        <p className="mt-2 text-muted">
          Email: {user?.email}
        </p>
      </section>

      <button
        type="button"
        onClick={() => signOutMutation.mutate()}
        disabled={signOutMutation.isPending}
        className="rounded-full border border-line px-5 py-2 text-sm font-medium text-fg hover:bg-surface-2 disabled:opacity-60"
      >
        {signOutMutation.isPending ? 'Signing out...' : 'Sign out'}
      </button>
    </div>
  );
}

function Placeholder({ title }: { title: string }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-fg">{title}</h2>
      <p className="mt-2 text-muted">
        This section will be implemented in the upcoming phases.
      </p>
    </div>
  );
}

function NotFound() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-3xl font-bold text-fg">404</h1>
      <p className="mt-2 text-muted">Page not found.</p>
    </div>
  );
}

const appPages = (
  <>
    <Route index element={<Dashboard />} />
    <Route path="subscriptions" element={<Placeholder title="Subscriptions" />} />
    <Route path="calendar" element={<Placeholder title="Calendar" />} />
    <Route path="budget" element={<Placeholder title="Budget" />} />
    <Route path="trials" element={<Placeholder title="Free trials" />} />
    <Route path="settings" element={<Placeholder title="Settings" />} />
  </>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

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

      {/* Keep the old dashboard URL working */}
      <Route path="/dashboard" element={<Navigate to="/app" replace />} />

      {import.meta.env.DEV && (
        <Route path="/kit" element={<Kit />} />
      )}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;