import type { MetadataRoute } from "next";
import { PERSON, SITE_NAME } from "@/lib/site";

// Name, colours and icon for when the site is added to a phone's home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PERSON.fullName} · ${SITE_NAME}`,
    short_name: SITE_NAME,
    description: `${PERSON.fullName} (${PERSON.nameHindi}), ${PERSON.jobTitle} at ${PERSON.organization.name}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#F5F0E8",
    theme_color: "#2C3E6B",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
