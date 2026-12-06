import { PUBLIC_ROUTES } from "../src/lib/data/routes";

export const ORIGIN = "https://ai.rayneops.dev";
export const PAGES: string[] = PUBLIC_ROUTES.map((route) => route.path);
export const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];
