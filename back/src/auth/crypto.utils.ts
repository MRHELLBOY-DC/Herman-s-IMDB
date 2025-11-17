import { createHash, randomBytes } from 'crypto';

export function stringToSha1(text: string): string {
  return createHash('sha1').update(text).digest('hex');
}

export function generateAuthToken(email: string): string {
  const randomString = randomBytes(32).toString('hex');
  return createHash('sha256').update(email + randomString).digest('hex');
}
