import { withSupabase } from "@supabase/server";

const TIMEOUT = 10_000;
const LIMIT = 20;

/**
 * Passes a product search on to the product API (docs/search-api.md), so that its address and token
 * stay out of the public app. Only signed-in users get through.
 */
export default {
  fetch: withSupabase({ auth: "user" }, async (request) => {
    if (request.method !== "POST") {
      return Response.json({ message: "Method not allowed" }, { status: 405 });
    }

    const body: unknown = await request.json().catch(() => null);
    const query =
      typeof body === "object" && body !== null && "query" in body ? body.query : undefined;
    if (typeof query !== "string" || !query.trim()) {
      return Response.json({ message: "query is required" }, { status: 400 });
    }

    const baseUrl = Deno.env.get("PRODUCT_API_URL");
    const token = Deno.env.get("PRODUCT_API_TOKEN");
    if (!baseUrl || !token) {
      console.error("PRODUCT_API_URL or PRODUCT_API_TOKEN is not set");
      return Response.json({ message: "Product search is not configured" }, { status: 500 });
    }

    try {
      const url = new URL("/api/products/search", baseUrl);
      url.searchParams.set("q", query.trim());
      url.searchParams.set("limit", String(LIMIT));
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(TIMEOUT),
      });
      if (!response.ok) throw new Error(`Product API responded with ${response.status}`);
      const { products } = await response.json();
      if (!Array.isArray(products)) throw new Error("Product API responded without products");
      return Response.json({ products });
    } catch (error) {
      // Details stay in the function's logs, because they can contain the address of the API.
      console.error(error);
      return Response.json({ message: "Product search failed" }, { status: 502 });
    }
  }),
};
