/**
 * Generate a URL-safe random slug for project share links.
 * 10 characters, lowercase + digits.
 */
export function generateShareSlug(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let slug = '';
  for (let i = 0; i < 10; i++) {
    slug += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return slug;
}
