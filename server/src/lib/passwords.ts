import bcrypt from 'bcryptjs';

const ROUNDS = 12;
let dummy: Promise<string> | undefined;

export const hashPassword = (plain: string) => bcrypt.hash(plain, ROUNDS);

/** Same cost whether or not the account exists, so response time does not reveal registered emails. */
export async function verifyPassword(plain: string, hash?: string | null) {
  const target =
    hash ?? (await (dummy ??= bcrypt.hash('placeholder-password', ROUNDS)));

  const match = await bcrypt.compare(plain, target);
  return Boolean(hash) && match;
}