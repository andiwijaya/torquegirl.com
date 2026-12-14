export const siteDestinations = [
  { label: 'Home', href: '/' },
  { label: 'Tools', href: '/tools' },
  { label: 'Technology', href: '/technology' },
  { label: 'Engines', href: '/engines' },
  { label: 'Off Track', href: '/off-track' },
  { label: 'About', href: '/#about' },
] as const;

export type SiteDestination = (typeof siteDestinations)[number]['label'];
