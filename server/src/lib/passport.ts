import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GithubStrategy } from 'passport-github2';

import { env, features } from '../config/env';
import { findOrCreateOAuthUser } from '../modules/auth/oauth.service';

const callbackURL = (provider: string) =>
  env.CLIENT_URL + '/api/v1/auth/' + provider + '/callback';

// Google OAuth strategy
if (features.google) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID!,
        clientSecret: env.GOOGLE_CLIENT_SECRET!,
        callbackURL: callbackURL('google'),
      },
      async (_at, _rt, profile, done) => {
        try {
          const j = profile._json;

          if (!j.email || !j.email_verified) {
            return done(null, false, { code: 'oauth_email' });
          }

          done(
            null,
            await findOrCreateOAuthUser({
              provider: 'google',
              providerId: profile.id,
              email: j.email,
              name: profile.displayName,
              avatar: profile.photos?.[0]?.value,
            }),
          );
        } catch (e) {
          done(e as Error);
        }
      },
    ),
  );
}

// GitHub OAuth strategy
if (features.github) {
  passport.use(
    new GithubStrategy(
      {
        clientID: env.GITHUB_CLIENT_ID!,
        clientSecret: env.GITHUB_CLIENT_SECRET!,
        callbackURL: callbackURL('github'),
        scope: ['user:email'],
      },
      async (
        accessToken: string,
        _refreshToken: string,
        profile: {
          id: string;
          displayName?: string;
          username?: string;
          photos?: { value: string }[];
        },
        done: (
          e: Error | null,
          user?: Express.User | false,
          info?: object,
        ) => void,
      ) => {
        try {
          // Fetch verified email addresses directly from GitHub.
          const emailResponse = await fetch(
            'https://api.github.com/user/emails',
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28',
                'User-Agent': 'Subscription-Tracker',
              },
            },
          );

          if (!emailResponse.ok) {
            throw new Error(
              `GitHub email lookup failed: ${emailResponse.status}`,
            );
          }

          const emails = (await emailResponse.json()) as {
            email: string;
            primary: boolean;
            verified: boolean;
          }[];

          const email = (
            emails.find((e) => e.primary && e.verified) ??
            emails.find((e) => e.verified)
          )?.email;

          if (!email) {
            return done(null, false, { code: 'oauth_email' });
          }

          done(
            null,
            await findOrCreateOAuthUser({
              provider: 'github',
              providerId: String(profile.id),
              email,
              name: profile.displayName || profile.username,
              avatar: profile.photos?.[0]?.value,
            }),
          );
        } catch (e) {
          done(e as Error);
        }
      },
    ),
  );
}

export default passport;