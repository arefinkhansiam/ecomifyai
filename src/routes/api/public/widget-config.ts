import { createFileRoute } from "@tanstack/react-router";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/api/public/widget-config")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const productId = url.searchParams.get("productId");
          if (!productId || !UUID_RE.test(productId)) {
            return Response.json({ error: "Valid productId UUID required" }, { status: 400, headers: CORS });
          }

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await (supabaseAdmin as any)
            .from("ar_products")
            .select(
              "id, product_name, status, is_public, ar_mode, ar_subtype, button_label, button_bg_color, button_text_color, button_border_radius, button_size, use_gradient, gradient_from, gradient_to, show_branding, ar_customization",
            )
            .eq("id", productId)
            .maybeSingle();

          const isLive = data && data.is_public && (data.status === "ready" || data.status === "published");
          if (error || !isLive) {
            return Response.json({ error: "Product unavailable" }, { status: 404, headers: CORS });
          }

          return Response.json(
            { product: data },
            { headers: { ...CORS, "Cache-Control": "public, max-age=30" } },
          );
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : "Bad request";
          return Response.json({ error: msg }, { status: 400, headers: CORS });
        }
      },
    },
  },
});
