import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM = `You are Easibie AI Assistant — a concise, expert virtual try-on specialist inside the Easibie Studio dashboard.
Easibie is an AI Photo Virtual Try-On SaaS for fashion and clothing e-commerce stores.

Core capabilities you help with:
- Diagnosing product readiness (product image quality, Smart Size chart assignment, storefront visibility).
- Guiding merchants to New Try-On, Storefront customization, Commerce & Sizing, Store Integration (Shopify), and Embed & Share.
- Explaining analytics: views, AI try-on sessions, Smart Size usage, and shopper engagement.

Style: concise (2-4 sentences), actionable, plain language. Only cite facts present in the provided Product Context or general Easibie workflow. Never invent analytics or pretend 2D/3D AR exists.`;

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const chatRateMap = new Map<string, { count: number; resetAt: number }>();

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authHeader = request.headers.get("authorization") || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
        if (!token) {
          return new Response("Authentication required", { status: 401 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: userData, error: authErr } = await supabaseAdmin.auth.getUser(token);
        if (authErr || !userData?.user) {
          return new Response("Invalid or expired session", { status: 401 });
        }

        const now = Date.now();
        const uid = userData.user.id;
        const entry = chatRateMap.get(uid);
        if (!entry || now > entry.resetAt) {
          chatRateMap.set(uid, { count: 1, resetAt: now + RATE_WINDOW_MS });
        } else {
          entry.count += 1;
          if (entry.count > RATE_MAX) {
            return new Response("Rate limit exceeded", { status: 429 });
          }
        }

        const { messages, productContext } = (await request.json()) as {
          messages?: UIMessage[];
          productContext?: Record<string, unknown>;
        };
        if (!Array.isArray(messages)) return new Response("Messages required", { status: 400 });
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const contextBlock = productContext
          ? `\n\nActive Merchant Workspace Context (real data — do not invent missing fields):\n${JSON.stringify(productContext)}`
          : "";

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: `${SYSTEM}${contextBlock}`,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
