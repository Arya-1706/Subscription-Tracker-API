import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useSignIn } from '../features/auth/useAuth';
import {
  OAuthButtons,
  OAUTH_ERRORS,
} from '../features/auth/OAuthButtons';
import { normalizeApiError } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Card } from '../components/ui/Card';
import {
  signInSchema,
  type SignInFormData,
} from '../validations/auth.validation';

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const signInMutation = useSignIn();
  const [serverError, setServerError] = useState('');

  const oauthError = searchParams.get('error');
  const oauthMessage = oauthError
    ? OAUTH_ERRORS[oauthError] ?? OAUTH_ERRORS.oauth
    : '';

  useEffect(() => {
    if (oauthError) {
      setSearchParams({}, { replace: true });
    }
  }, [oauthError, setSearchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = async (data: SignInFormData) => {
    setServerError('');

    try {
      await signInMutation.mutateAsync(data);

      const from = location.state?.from?.pathname || '/app';
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(normalizeApiError(error).message);
    }
  };

  const displayedError = serverError || oauthMessage;

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-fg">
            Welcome Back
          </h1>

          <p className="mt-2 text-muted">
            Sign in to manage your subscriptions.
          </p>
        </div>

        <OAuthButtons />

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase text-muted">
            Or continue with email
          </span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Field
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {displayedError && (
            <p
              role="alert"
              className="rounded-lg bg-danger/10 p-3 text-sm text-danger"
            >
              {displayedError}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            loading={signInMutation.isPending}
            disabled={signInMutation.isPending}
          >
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Don't have an account?{' '}
          <Link
            to="/sign-up"
            className="font-medium text-primary hover:underline"
          >
            Create Account
          </Link>
        </p>
      </Card>
    </main>
  );
};

export default SignIn;