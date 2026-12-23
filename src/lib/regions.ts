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

const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

// Placeholder photos from Unsplash until real cottage photos exist.
export const photos = {
  hero: photo("1797719906649-f52b8e22a449"),
  owners: photo("1786911837158-da3ce99a9125"),
};

export const photoCredits = [
  ["Julian Obermeier", "jlaoemir533"],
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
