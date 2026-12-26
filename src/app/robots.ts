import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

/** Allow everything and point crawlers at the sitemap. (The parked `_sandbox` page is not routed.) */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
