import type { APIRoute } from "astro";
import { buildSitemapXml } from "@/lib/seo";

export const GET: APIRoute = () => {
  return new Response(buildSitemapXml(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
