import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useSignUp } from '../features/auth/useAuth';
import {
  OAuthButtons,
  OAUTH_ERRORS,
} from '../features/auth/OAuthButtons';
import { normalizeApiError } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Card } from '../components/ui/Card';
import {
  signUpSchema,
  type SignUpFormData,
} from '../validations/auth.validation';

const SignUp = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const signUpMutation = useSignUp();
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
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpFormData) => {
    setServerError('');

    try {
      await signUpMutation.mutateAsync(data);
      navigate('/app', { replace: true });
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
            Create Account
          </h1>

          <p className="mt-2 text-muted">
            Start managing your subscriptions today.
          </p>
        </div>

        <OAuthButtons />

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase text-muted">
            Or sign up with email
          </span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field
            label="Full Name"
            type="text"
            placeholder="Enter your name"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />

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
            placeholder="Create a password"
            autoComplete="new-password"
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
            loading={signUpMutation.isPending}
            disabled={signUpMutation.isPending}
          >
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link
            to="/sign-in"
            className="font-medium text-primary hover:underline"
          >
            Sign In
          </Link>
        </p>
      </Card>
    </main>
  );
};

export default SignUp;