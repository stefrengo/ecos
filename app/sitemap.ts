import type { MetadataRoute } from "next";
import { site } from "@/data/site";

const routes = [
  "",
  "/cooperation-partnership",
  "/formazione-mobilita-europea",
  "/happy-club",
  "/cooperazione-sviluppo",
  "/chi-siamo",
  "/comitato-scientifico",
  "/news",
  "/contatti",
  "/artemis",
  "/artemis/about-artemis",
  "/artemis/partnership",
  "/artemis/deliverables",
  "/artemis/news",
  "/privacy",
  "/cookie-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${site.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
