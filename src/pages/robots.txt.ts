import type { APIRoute } from "astro";
import { buildRobotsTxt } from "@/lib/seo";

export const GET: APIRoute = () => {
  return new Response(buildRobotsTxt(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
