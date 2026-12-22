import { createFileRoute } from "@tanstack/react-router";
import { validateClothingAnchors } from "@/lib/ar/capabilities";
import { resolveCategory } from "@/lib/ar/runtime-adapter";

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
              "id, product_name, status, is_public, ar_mode, ar_subtype, button_label, button_bg_color, button_text_color, button_border_radius, button_size, use_gradient, gradient_from, gradient_to, show_branding, ar_customization, processed_image_url, original_image_url",
            )
            .eq("id", productId)
            .maybeSingle();

          const isLive = data && data.is_public && (data.status === "ready" || data.status === "published");
          if (error || !isLive) {
            return Response.json({ error: "Product unavailable" }, { status: 404, headers: CORS });
          }

          const custObj = (data.ar_customization || {}) as Record<string, any>;
          const meta = (custObj.ar_meta || {}) as Record<string, any>;
          const resolved = resolveCategory(meta.category || data.ar_mode, data.ar_subtype);
          const clothingAnchors = meta.category_params?.clothingAnchors || meta.clothingAnchors || null;
          const hasValidClothingAnchors = validateClothingAnchors(clothingAnchors);
          const hasImage = Boolean(data.processed_image_url || data.original_image_url);
          const liveEnabled = meta.live_enabled !== false;
          const aiEnabled = meta.ai_enabled !== false;

          let selectedMode: "live_2d" | "ai_photo" = "ai_photo";
          let reason = "AI photo try-on available.";
          if (resolved.category === "furniture") {
            selectedMode = "ai_photo";
            reason = "AI room photo placement available.";
          } else if ((resolved.category === "eyewear" || resolved.category === "jewellery") && liveEnabled && hasImage) {
            selectedMode = "live_2d";
            reason = `Live 2D ${resolved.category} camera overlay available.`;
          } else if (resolved.category === "clothing" && liveEnabled && hasImage && hasValidClothingAnchors) {
            selectedMode = "live_2d";
            reason = "Live 2D body-aligned garment overlay ready.";
          }

          const { processed_image_url: _p, original_image_url: _o, ...publicProduct } = data;

          return Response.json(
            {
              product: publicProduct,
              calibration: {
                anchorType: meta.anchor_type || "default",
                transform: meta.transform || null,
                categoryParams: meta.category_params || {},
                clothingAnchors: hasValidClothingAnchors ? clothingAnchors : null,
                versionNumber: meta.calibration_version || 1,
              },
              trackingConfig: {
                category: resolved.category,
                subtype: resolved.subtype ?? null,
                liveArAvailable: selectedMode === "live_2d",
                aiTryOnAvailable: aiEnabled && hasImage,
                selectedMode,
                reason,
              },
            },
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
