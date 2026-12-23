import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SubmitReviewInput = z.object({
  productId: z.string().uuid(),
  authorName: z.string().min(1).max(60),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(2).max(800),
  fitFeedback: z.enum(["runs_small", "true_to_size", "runs_large", "n_a"]).optional(),
  selectedSize: z.string().max(24).optional(),
  consentPhoto: z.boolean().optional(),
  photoDataUrl: z.string().max(4_000_000).optional().nullable(),
});

export const Route = createFileRoute("/api/public/reviews")({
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
          const { data: prod, error } = await (supabaseAdmin as any)
            .from("ar_products")
            .select("id, is_public, ar_customization")
            .eq("id", productId)
            .maybeSingle();

          if (error || !prod || !prod.is_public) {
            return Response.json({ error: "Product not found" }, { status: 404, headers: CORS });
          }

          const allReviews: any[] = Array.isArray(prod.ar_customization?.reviews)
            ? prod.ar_customization.reviews
            : [];
          const approved = allReviews.filter((r) => r.status === "approved");
          const avgRating =
            approved.length > 0
              ? Number((approved.reduce((s, r) => s + Number(r.rating || 0), 0) / approved.length).toFixed(1))
              : null;

          return Response.json(
            {
              reviews: approved.map(({ photoDataUrl, photoApproved, ...rest }) => ({
                ...rest,
                photoUrl: photoApproved ? photoDataUrl : null,
              })),
              count: approved.length,
              averageRating: avgRating,
            },
            { headers: CORS },
          );
        } catch (e: unknown) {
          return Response.json({ error: e instanceof Error ? e.message : "Bad request" }, { status: 400, headers: CORS });
        }
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const data = SubmitReviewInput.parse(body);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: prod, error } = await (supabaseAdmin as any)
            .from("ar_products")
            .select("id, is_public, ar_customization")
            .eq("id", data.productId)
            .maybeSingle();

          if (error || !prod || !prod.is_public) {
            return Response.json({ error: "Product not found" }, { status: 404, headers: CORS });
          }

          const prevCust = prod.ar_customization || {};
          const prevReviews: any[] = Array.isArray(prevCust.reviews) ? prevCust.reviews : [];

          const newReview = {
            id: crypto.randomUUID(),
            authorName: data.authorName.trim(),
            rating: data.rating,
            comment: data.comment.trim(),
            fitFeedback: data.fitFeedback ?? "n_a",
            selectedSize: data.selectedSize?.trim() || null,
            photoDataUrl: data.consentPhoto && data.photoDataUrl ? data.photoDataUrl : null,
            photoApproved: false, // Merchant must explicitly approve photos
            status: "pending", // Merchant moderation required before public display
            featured: false,
            verifiedPurchase: false, // Never claim verified purchase without order confirmation
            merchantReply: null,
            createdAt: new Date().toISOString(),
          };

          const { error: upErr } = await (supabaseAdmin as any)
            .from("ar_products")
            .update({
              ar_customization: {
                ...prevCust,
                reviews: [newReview, ...prevReviews].slice(0, 100),
              },
            })
            .eq("id", prod.id);

          if (upErr) throw upErr;

          return Response.json({ ok: true, status: "pending_moderation" }, { headers: CORS });
        } catch (e: unknown) {
          return Response.json({ error: e instanceof Error ? e.message : "Invalid review" }, { status: 400, headers: CORS });
        }
      },
    },
  },
});
