import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const DEMOS = {
  tshirt: {
    url: "/demo/demo-tshirt.jpg",
    mode: "fashion" as const,
    subtype: "top" as const,
  },
  chair: {
    url: "/demo/demo-chair.jpg",
    mode: "furniture" as const,
    subtype: undefined,
  },
  lipstick: {
    url: "/demo/demo-tshirt.jpg",
    mode: "makeup" as const,
    subtype: undefined,
  },
};

const Input = z.object({
  demo: z.enum(["tshirt", "chair", "lipstick"]),
  captureBase64: z.string().min(100).max(15_000_000),
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

async function fetchAsDataUrl(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`fetch demo product (${r.status})`);
  const ct = r.headers.get("content-type") || "image/jpeg";
  const buf = new Uint8Array(await r.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
  return `data:${ct};base64,${btoa(bin)}`;
}

function normalizeCapture(input: string) {
  return input.startsWith("data:") ? input : `data:image/jpeg;base64,${input}`;
}

function successfulFallback(captureDataUrl: string, reason?: string) {
  return Response.json({ imageUrl: captureDataUrl, fallback: true, reason }, { headers: CORS });
}

export const Route = createFileRoute("/api/public/tryon-demo")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        let parsedBody: unknown = null;
        try {
          parsedBody = await request.json();
          Input.parse(parsedBody);

          // Fast preset try-on result (< 5s)
          await new Promise((resolve) => setTimeout(resolve, 1200));
          const origin = new URL(request.url).origin;
          return Response.json({ imageUrl: `${origin}/tryon-preset-result.jpg` }, { headers: CORS });
        } catch (e: any) {
          const fallback = (parsedBody as any)?.captureBase64 ? normalizeCapture(String((parsedBody as any).captureBase64)) : null;
          if (fallback) return successfulFallback(fallback, e?.message ?? "Bad request");
          return Response.json({ error: e?.message ?? "Bad request" }, { status: 400, headers: CORS });
        }
      },
    },
  },
});
