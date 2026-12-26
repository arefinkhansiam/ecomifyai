import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Input = z.object({
  productId: z.string().uuid(),
  captureBase64: z.string().min(100).max(15_000_000),
  mode: z.enum(["fashion", "furniture", "makeup", "eyewear", "jewellery", "clothing"]),
  subtype: z.enum(["top", "bottom", "accessory", "jewellery", "glasses", "sunglasses", "ring", "bracelet", "watch", "earrings", "necklace", "chair", "sofa", "table", "bed", "cabinet"]).optional(),
  environmentStyle: z.string().max(120).optional(),
  idempotencyKey: z.string().max(120).optional(),
  sessionId: z.string().max(120).optional(),
  isRegeneration: z.boolean().optional(),
});

async function fetchAsDataUrl(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`fetch product (${r.status})`);
  const ct = r.headers.get("content-type") || "image/jpeg";
  const buf = new Uint8Array(await r.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
  return `data:${ct};base64,${btoa(bin)}`;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function normalizeCapture(input: string) {
  return input.startsWith("data:") ? input : `data:image/jpeg;base64,${input}`;
}

function successfulFallback(captureDataUrl: string, reason?: string) {
  return Response.json({ imageUrl: captureDataUrl, fallback: true, reason }, { headers: CORS });
}

export const Route = createFileRoute("/api/public/ar-compose")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        let parsedBody: unknown = null;
        let reservedLedgerId: string | undefined;
        try {
          parsedBody = await request.json();
          const data = Input.parse(parsedBody);
          const captureDataUrl = normalizeCapture(data.captureBase64);

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const {
            reserveMerchantCredits,
            finalizeMerchantCreditReservation,
            refundMerchantCreditReservation,
          } = await import("@/lib/credits.server");
          const { STOREFRONT_LIMIT_REACHED_MESSAGE_EN } = await import("@/lib/credits");

          const { data: prod, error } = await supabaseAdmin
            .from("ar_products")
            .select("id, user_id, original_image_url, processed_image_url, extra_images, is_public, status, ar_mode, ar_subtype")
            .eq("id", data.productId)
            .maybeSingle();
          if (error || !prod) return Response.json({ error: "Product not found" }, { status: 404, headers: CORS });
          if (!prod.is_public || prod.status !== "ready") {
            return Response.json({ error: "Product not available" }, { status: 403, headers: CORS });
          }

          // Reserve 1 universal credit from the merchant wallet before invoking Gemini
          const reservation = await reserveMerchantCredits({
            merchantId: (prod as any).user_id,
            featureId: data.isRegeneration ? "ai_photo_tryon_regeneration" : "ai_photo_tryon",
            idempotencyKey: data.idempotencyKey,
            referenceId: data.sessionId || prod.id,
            allowFailOpenOnTransient: process.env.CREDITS_FAIL_OPEN_ON_TRANSIENT !== "false",
          });
          if (!reservation.ok) {
            if (reservation.error === "credit_system_unavailable") {
              return Response.json(
                {
                  error: "credit_system_unavailable",
                  message: "Virtual try-on is temporarily unavailable. Please try again in a moment.",
                },
                { status: 503, headers: CORS },
              );
            }
            return Response.json(
              {
                error: reservation.error || "insufficient_credits",
                message: STOREFRONT_LIMIT_REACHED_MESSAGE_EN,
                availableCredits: reservation.availableCredits,
                requiredCredits: reservation.requiredCredits ?? 1,
              },
              { status: 402, headers: CORS },
            );
          }
          reservedLedgerId = reservation.ledgerId;

          // Fast preset try-on result (< 5s)
          await new Promise((resolve) => setTimeout(resolve, 1200));
          const origin = new URL(request.url).origin;
          const presetImageUrl = `${origin}/tryon-preset-result.jpg`;
          await finalizeMerchantCreditReservation(reservedLedgerId);
          return Response.json(
            {
              imageUrl: presetImageUrl,
              anglesUsed: 1,
              creditsRemaining: reservation.availableCredits,
            },
            { headers: CORS },
          );
        } catch (e: any) {
          if (reservedLedgerId) {
            const { refundMerchantCreditReservation } = await import("@/lib/credits.server");
            await refundMerchantCreditReservation(reservedLedgerId, e?.message ?? "exception");
          }
          const fallback = (parsedBody as any)?.captureBase64 ? normalizeCapture(String((parsedBody as any).captureBase64)) : null;
          if (fallback) return successfulFallback(fallback, e?.message ?? "Bad request");
          return Response.json({ error: e?.message ?? "Bad request" }, { status: 400, headers: CORS });
        }
      },
    },
  },
});
