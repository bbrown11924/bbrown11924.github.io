import type { MetadataRoute } from "next";
import { site } from "@/site.config";

// Lets browsers offer "Install app" / "Add to Home screen". The icons are
// PNG renders of app/icon.svg; the maskable one is full-bleed so Android can
// crop it to any shape.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.name,
    short_name: "B. J. Brown",
    description: site.tagline,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
