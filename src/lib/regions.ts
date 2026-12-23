export const regions = [
  "adjara",
  "bakuriani",
  "borjomi",
  "gudauri",
  "kakheti",
  "kazbegi",
  "racha",
  "svaneti",
] as const;

export type Region = (typeof regions)[number];

// Where the map opens for each region, before the owner sets the pin.
export const regionCenters: Record<Region, [number, number]> = {
  adjara: [41.64, 42.0],
  bakuriani: [41.75, 43.53],
  borjomi: [41.84, 43.39],
  gudauri: [42.48, 44.48],
  kakheti: [41.92, 45.47],
  kazbegi: [42.66, 44.64],
  racha: [42.52, 43.15],
  svaneti: [43.04, 42.73],
};

// Resized at the source: the originals are so large that fetching them can time out.
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1920&q=80&fm=jpg`;

// Placeholder photos from Unsplash until real cottage photos exist.
export const photos = {
  // Mount Kazbek. public/ridge.webp masks the sky of exactly this photo.
  hero: photo("1604769959278-736639b9a2f5"),
  owners: photo("1786911837158-da3ce99a9125"),
};

export const photoCredits = [
  ["Marishka Tsiklauri", "marishkunebi"],
  ["Valentin Gerardi", "valentin_gerardi"],
  ["David Kapanadze", "demna"],
  ["Aleko Kezevadze", "alexanderkez"],
  ["Patrick Schneider", "patrick_schneider"],
  ["Vruyr Martirosyan", "vruyr"],
];

// Lowest to highest, approximate metres above sea level of the main town.
export const featuredRegions = [
  { region: "borjomi", metres: 820, photo: photo("1635191126434-9d2f74595e8a") },
  { region: "svaneti", metres: 1500, photo: photo("1738599492207-c93f5760ea4c") },
  { region: "kazbegi", metres: 1740, photo: photo("1577701122197-c9607038bd90") },
  { region: "gudauri", metres: 2200, photo: photo("1546706442-373624e9c90b") },
] as const;

/** Metres around an approximate place that always contain the real one. */
export const areaRadius = 1500;

// The same grid square for every request, so repeated visits reveal nothing more.
const grid = (value: number) => +((Math.floor(value * 50) + 0.5) / 50).toFixed(2);

export const approximate = (lat: number, lng: number) => ({
  lat: grid(lat),
  lng: grid(lng),
});
