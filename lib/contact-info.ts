type ContactPhone = { name: string; role?: string; number: string };

const phones: readonly ContactPhone[] = [
  // Add verified public contacts here.
];

const configuredEmail = process.env.LINK_CONTACT_EMAIL?.trim() ?? '';
const email = /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(configuredEmail) ? configuredEmail : '';
const instagramUrl = process.env.LINK_INSTAGRAM_URL?.trim() ?? '';

function getInstagram(value: string) {
  try {
    const url = new URL(value);
    const [username, ...rest] = url.pathname.split('/').filter(Boolean);
    if (url.protocol === 'https:' && /^(www\.)?instagram\.com$/i.test(url.hostname)
      && username && /^[a-z0-9._]+$/i.test(username) && !rest.length && !url.username && !url.password) {
      return { username, url: url.href };
    }
  } catch {
    // A missing or malformed setting leaves the channel pending.
  }
  return { username: '', url: '' };
}

export const contactInfo = { email, instagram: getInstagram(instagramUrl), phones };
