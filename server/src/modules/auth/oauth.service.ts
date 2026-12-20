import { User, type UserDoc } from '../users/user.model';

export interface OAuthProfile {
  provider: 'google' | 'github';
  providerId: string;
  email: string;
  name?: string;
  avatar?: string;
}

// Providers can return names that don't satisfy our User model.
const cleanName = (raw: string | undefined, email: string) => {
  const name = (raw ?? '').trim().slice(0, 50);

  return name.length >= 2
    ? name
    : (email.split('@')[0] ?? 'User').padEnd(2, '_').slice(0, 50);
};

const safeAvatar = (url?: string) =>
  url?.startsWith('https://') ? url.slice(0, 500) : undefined;

export async function findOrCreateOAuthUser(
  p: OAuthProfile,
): Promise<UserDoc> {
  const link = { provider: p.provider, providerId: p.providerId };
  const email = p.email.trim().toLowerCase();

  const linked = await User.findOne({
    providers: { $elemMatch: link },
  }).select('+tokenVersion');

  if (linked) return linked;

  const sameEmail = await User.findOne({ email }).select(
    '+password +tokenVersion',
  );

  if (sameEmail) return linkToExisting(sameEmail, link, p.avatar);

  try {
    return await User.create({
      name: cleanName(p.name, email),
      email,
      emailVerified: true,
      avatar: safeAvatar(p.avatar),
      providers: [link],
    });
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;

    // Another callback may have created the account simultaneously.
    const winner = await User.findOne({ email }).select(
      '+password +tokenVersion',
    );

    if (!winner) throw err;

    return linkToExisting(winner, link, p.avatar);
  }
}

async function linkToExisting(
  user: UserDoc,
  link: { provider: 'google' | 'github'; providerId: string },
  avatar?: string,
) {
  if (
    !user.providers.some(
      (x) => x.provider === link.provider && x.providerId === link.providerId,
    )
  ) {
    user.providers.push(link);
  }

  user.avatar ||= safeAvatar(avatar);

  if (!user.emailVerified) {
    // Pre-hijacking defence: the previous password owner
    // never proved ownership of this email address.
    user.password = undefined;
    user.tokenVersion += 1;
    user.emailVerified = true;
  }

  await user.save();

  return user;
}