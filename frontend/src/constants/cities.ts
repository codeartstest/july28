export const CITIES = [
  'Istanbul',
  'Cappadocia',
  'Antalya',
  'Izmir',
  'Bodrum',
  'Ankara',
  'Trabzon',
  'Marmaris',
] as const;

export type City = (typeof CITIES)[number];