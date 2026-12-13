/**
 * Allow-listed icon keys that admins can pick for services. The database stores only the key;
 * components map keys to icon components — nothing from the DB is ever executed or rendered as markup.
 */
export const ICON_KEYS = [
  'code',
  'layers',
  'server',
  'database',
  'layout',
  'git-branch',
  'users',
  'briefcase',
  'compass',
  'shield',
  'rocket',
  'cpu',
  'message',
  'chart',
  'sparkles',
  'globe',
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

export const SOCIAL_PLATFORMS = [
  'github',
  'linkedin',
  'facebook',
  'instagram',
  'x',
  'youtube',
  'hackerrank',
  'website',
  'other',
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
