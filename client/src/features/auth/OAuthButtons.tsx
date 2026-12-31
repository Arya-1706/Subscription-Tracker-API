const providers = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub' },
] as const;

export function OAuthButtons() {
  return (
    <div className="grid gap-3">
      {providers.map((provider) => (
        <a
          key={provider.id}
          href={`/api/v1/auth/${provider.id}`}
          className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-fg transition hover:bg-surface-2"
        >
          {provider.label}
        </a>
      ))}
    </div>
  );
}

export const OAUTH_ERRORS: Record<string, string> = {
  oauth: 'Sign-in failed. Please try again.',
  oauth_denied: 'You cancelled the sign-in.',
  oauth_state: 'That sign-in link expired. Please start again.',
  oauth_email: 'Your provider did not share a verified email address.',
};