export const CATEGORIES = [
  'Historical',
  'Natural',
  'Cultural',
  'Beach',
  'Adventure',
] as const;

export type Category = (typeof CATEGORIES)[number];