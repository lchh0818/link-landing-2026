export const DEMO_DAY_REGISTRATION_URL = 'https://forms.gle/8CLqqWcjQfRustHi7';

export const site = {
  name: 'Link',
  url: process.env.LINK_SITE_URL || 'https://www.linkdemoday.site',
  tagline: '미래의 창업가를 연결하다, Link.',
} as const;
export const navigation = [
  { label: 'About', href: '/about' },
  { label: 'Event', href: '/event' },
  { label: 'Review', href: '/review' },
  { label: 'Contact', href: '/contact' },
] as const;
