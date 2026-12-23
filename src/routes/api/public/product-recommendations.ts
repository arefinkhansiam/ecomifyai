import { createFileRoute } from "@tanstack/react-router";
import { scoreComplementaryMatch, validateSafeProductUrl } from "@/lib/commerce/upsell";
import { resolveCategory } from "@/lib/ar/runtime-adapter";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/api/public/product-recommendations")({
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
          const { data: source, error: srcErr } = await (supabaseAdmin as any)
            .from("ar_products")
            .select("id, user_id, product_name, ar_mode, ar_subtype, dominant_color, is_public, status, ar_customization")
            .eq("id", productId)
            .maybeSingle();

          if (srcErr || !source || !source.is_public) {
            return Response.json({ error: "Product not found" }, { status: 404, headers: CORS });
          }

          const commerce = (source.ar_customization?.commerce || {}) as Record<string, any>;
          const upsell = (commerce.upsell || {}) as {
            enabled?: boolean;
            mode?: "merchant" | "ai" | "hybrid";
            aiEnabled?: boolean;
            manualProductIds?: string[];
            heading?: string;
          };

          const mode = upsell.mode || "hybrid";
          if (upsell.enabled === false || source.ar_customization?.featureVisibility?.completeYourLook === false) {
            return Response.json(
              {
                heading: upsell.heading || "Complete Your Look",
                mode,
                recommendations: [],
              },
              { headers: CORS },
            );
          }
          const manualIds = Array.isArray(upsell.manualProductIds) ? upsell.manualProductIds : [];
          const aiAllowed = upsell.aiEnabled !== false && mode !== "merchant";

          // CRITICAL: Enforce same-vendor isolation at database level (.eq("user_id", source.user_id))
          const { data: vendorCatalog } = await (supabaseAdmin as any)
            .from("ar_products")
            .select("id, product_name, ar_mode, ar_subtype, dominant_color, processed_image_url, original_image_url, is_public, status, ar_customization")
            .eq("user_id", source.user_id)
            .eq("is_public", true)
            .neq("id", source.id)
            .limit(40);

          const eligible = ((vendorCatalog ?? []) as any[]).filter(
            (p) => p.status === "ready" || p.status === "published",
          );

          const chosen: any[] = [];
          const seen = new Set<string>();

          // 1. Merchant-selected priority items (guaranteed same vendor)
          if (mode === "merchant" || mode === "hybrid") {
            for (const mid of manualIds) {
              const found = eligible.find((p) => p.id === mid);
              if (found && !seen.has(found.id)) {
                seen.add(found.id);
                chosen.push({ ...found, matchReason: "Merchant curated" });
              }
            }
          }

          // 2. AI/Complementary Mix & Match items from same vendor
          if (aiAllowed && chosen.length < 6) {
            const ranked = eligible
              .filter((p) => !seen.has(p.id))
              .map((p) => ({
                item: p,
                score: scoreComplementaryMatch(source, p),
              }))
              .sort((a, b) => b.score - a.score);

            for (const { item } of ranked) {
              if (chosen.length >= 6) break;
              seen.add(item.id);
              chosen.push({ ...item, matchReason: "Complements your look" });
            }
          }

          // Sign image URLs cleanly
          const recommendations = await Promise.all(
            chosen.map(async (p) => {
              const rawImg = p.processed_image_url || p.original_image_url;
              let imageUrl: string | null = null;
              if (rawImg) {
                if (/^https?:\/\//i.test(rawImg)) {
                  imageUrl = rawImg;
                } else {
                  const { data: signed } = await supabaseAdmin.storage
                    .from("product-images")
                    .createSignedUrl(rawImg, 3600);
                  imageUrl = signed?.signedUrl ?? null;
                }
              }
              const pCommerce = p.ar_customization?.commerce || {};
              const resolved = resolveCategory(p.ar_customization?.ar_meta?.category || p.ar_mode, p.ar_subtype);
              return {
                id: p.id,
                name: p.product_name,
                product_name: p.product_name,
                category: resolved.category,
                subtype: resolved.subtype ?? null,
                brand: pCommerce.brand || null,
                imageUrl,
                image_url: imageUrl,
                price: pCommerce.price || null,
                destinationUrl: validateSafeProductUrl(pCommerce.destinationUrl),
                destination_url: validateSafeProductUrl(pCommerce.destinationUrl),
                tryOnUrl: `/ar/view/${p.id}`,
                matchReason: p.matchReason,
              };
            }),
          );

          return Response.json(
            {
              heading: upsell.heading || "Complete Your Look",
              mode,
              recommendations,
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
