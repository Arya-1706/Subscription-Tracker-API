import { Routes, Route } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Kit from './pages/Kit';
import { useAuth } from './context/AuthContext';

function Landing() {
  return <h1>Welcome to Subscription Tracker</h1>;
}

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="mx-auto max-w-5xl">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Hello, {user?.name}!
            </h1>

            <p className="mt-2 text-slate-400">
              Welcome to your Subscription Tracker dashboard.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Sign Out
          </button>
        </div>

        <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-white">
            Your account
          </h2>

          <p className="mt-3 text-slate-400">
            Name: {user?.name}
          </p>

          <p className="mt-2 text-slate-400">
            Email: {user?.email}
          </p>
        </div>

      </div>
    </div>
  );
}

function NotFound() {
  return <h1>404 - Page Not Found</h1>;
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      {import.meta.env.DEV && (
        <Route path="/kit" element={<Kit />} />
      )}

      {/* Fallback route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;