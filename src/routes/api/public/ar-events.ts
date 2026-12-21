import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const EventInput = z.object({
  eventId: z.string().min(4).max(128).optional(),
  productId: z.string().uuid(),
  sessionId: z.string().min(4).max(128).optional(),
  eventType: z.enum([
    "product_viewed",
    "tryon_button_clicked",
    "tryon_started",
    "camera_permission_granted",
    "camera_permission_denied",
    "tracking_initialized",
    "asset_loaded",
    "tryon_completed",
    "variant_changed",
    "tryon_failed",
    "tryon_exited",
  ]),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_EVENTS = 120;
const eventRateMap = new Map<string, { count: number; resetAt: number }>();

export const Route = createFileRoute("/api/public/ar-events")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        try {
          const clientKey =
            request.headers.get("cf-connecting-ip") ||
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            "anon";
          const now = Date.now();
          const entry = eventRateMap.get(clientKey);
          if (!entry || now > entry.resetAt) {
            eventRateMap.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
          } else {
            entry.count += 1;
            if (entry.count > RATE_MAX_EVENTS) {
              return Response.json({ error: "Rate limit exceeded" }, { status: 429, headers: CORS });
            }
          }

          const parsed = EventInput.parse(await request.json());
          if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
            return Response.json(
              { ok: false, skipped: true, reason: "SUPABASE_SERVICE_ROLE_KEY not configured in local environment" },
              { status: 202, headers: CORS },
            );
          }
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          const { data: prod } = await supabaseAdmin
            .from("ar_products")
            .select("user_id, is_public, status")
            .eq("id", parsed.productId)
            .maybeSingle();

          const isLive = prod && prod.is_public && (prod.status === "ready" || prod.status === "published");
          if (!isLive) {
            return Response.json({ error: "Product not found" }, { status: 404, headers: CORS });
          }

          const { error } = await supabaseAdmin.from("tryon_events" as any).insert({
            product_id: parsed.productId,
            vendor_id: prod.user_id,
            session_id: parsed.sessionId ?? null,
            event_type: parsed.eventType,
            metadata: {
              ...(parsed.metadata ?? {}),
              ...(parsed.eventId ? { eventId: parsed.eventId } : {}),
            },
          });

          if (error) {
            return Response.json({ error: error.message }, { status: 500, headers: CORS });
          }
          return Response.json({ ok: true }, { headers: CORS });
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : "Bad request";
          return Response.json({ error: msg }, { status: 400, headers: CORS });
        }
      },
    },
  },
});
