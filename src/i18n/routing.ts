import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ka", "en", "ru"],
  defaultLocale: "ka",
  localePrefix: "as-needed",
  // Many Georgian users run English devices, so "/" always opens in Georgian.
  localeDetection: false,
});
