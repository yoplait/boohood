import type { MetadataRoute } from "next";

/** Web app manifest: name and icons when BooHood is added to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BooHood",
    short_name: "BooHood",
    description: "Connecting neighbors through spooky recipes, allergy awareness, and the magic of Halloween.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0b1a",
    theme_color: "#0d0b1a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
