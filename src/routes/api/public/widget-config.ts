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
              "id, product_name, status, is_public, ar_mode, ar_category, ar_subtype, button_label, button_bg_color, button_text_color, button_border_radius, button_size, use_gradient, gradient_from, gradient_to, show_branding, ar_customization, glb_url, usdz_url, processed_image_url, original_image_url",
            )
            .eq("id", productId)
            .maybeSingle();

          const isLive = data && data.is_public && (data.status === "ready" || data.status === "published");
          if (error || !isLive) {
            return Response.json({ error: "Product unavailable" }, { status: 404, headers: CORS });
          }

          const custObj = (data.ar_customization || {}) as Record<string, any>;
          const meta = (custObj.ar_meta || {}) as Record<string, any>;
          const resolved = resolveCategory(data.ar_category || meta.category || data.ar_mode, data.ar_subtype);
          const clothingAnchors = meta.category_params?.clothingAnchors || meta.clothingAnchors || null;
          const hasValidClothingAnchors = validateClothingAnchors(clothingAnchors);
          const hasRiggedGlb = Boolean(data.glb_url && meta.clothingRigStatus === "RIGGED_COMPATIBLE");
          const hasImage = Boolean(data.processed_image_url || data.original_image_url);

          let selectedMode: "live_2d" | "live_3d" | "model_viewer_ar" | "ai_photo" = "ai_photo";
          let reason = "AI photo try-on available.";
          if (resolved.category === "furniture" && (data.glb_url || data.usdz_url)) {
            selectedMode = "model_viewer_ar";
            reason = "3D/AR furniture viewer available.";
          } else if (resolved.category === "eyewear" || resolved.category === "jewellery") {
            selectedMode = data.glb_url ? "live_3d" : "live_2d";
            reason = data.glb_url ? "Live 3D face/hand tracking available." : "Live 2D overlay tracking available.";
          } else if (resolved.category === "clothing") {
            if (hasImage && hasValidClothingAnchors) {
              selectedMode = "live_2d";
              reason = "Mode A: Live 2D body-aligned garment overlay ready.";
            } else if (hasRiggedGlb) {
              selectedMode = "live_3d";
              reason = "Priority 2: Rigged 3D garment live AR ready.";
            } else {
              selectedMode = "ai_photo";
              reason = "Garment landmarks not calibrated; Mode B AI photo try-on active.";
            }
          }

          const { glb_url: _g, usdz_url: _u, processed_image_url: _p, original_image_url: _o, ...publicProduct } = data;

          return Response.json(
            {
              product: publicProduct,
              calibration: {
                anchorType: meta.anchor_type || "default",
                transform: meta.transform || null,
                clothingAnchors: hasValidClothingAnchors ? clothingAnchors : null,
                versionNumber: meta.calibration_version || 1,
              },
              trackingConfig: {
                category: resolved.category,
                subtype: resolved.subtype ?? null,
                liveArAvailable: selectedMode !== "ai_photo",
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
