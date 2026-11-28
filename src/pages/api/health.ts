import type { APIRoute } from "astro";
import { buildHealthPayload } from "@/lib/seo";

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(buildHealthPayload()), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
