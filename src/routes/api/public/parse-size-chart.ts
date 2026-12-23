import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { parseSizeChartText } from "@/lib/commerce/size-chart-parser";

const Input = z.object({
  imageBase64: z.string().min(20).max(14_000_000),
});

export const Route = createFileRoute("/api/public/parse-size-chart")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const parsed = Input.safeParse(await request.json().catch(() => null));
          if (!parsed.success) {
            return Response.json({ error: "Invalid image payload" }, { status: 400 });
          }

          const apiKey = process.env.LOVABLE_API_KEY;
          if (!apiKey) {
            return Response.json({
              fallback: true,
              reason: "ocr_unconfigured",
              error: "AI OCR extraction is not configured on this server. Paste text or enter measurements manually.",
            });
          }

          const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                {
                  role: "user",
                  content: [
                    {
                      type: "text",
                      text:
                        "Extract the clothing size chart table from this image. " +
                        "Output ONLY a pipe-delimited plain text table (e.g. `Size | Chest | Shoulder | Length | Sleeve`). " +
                        "Preserve exact numbers and units (cm or in) if visible. " +
                        "If a cell is unreadable or missing, put `-`. Never invent or guess missing measurements.",
                    },
                    { type: "image_url", image_url: { url: parsed.data.imageBase64 } },
                  ],
                },
              ],
            }),
          });

          if (!resp.ok) {
            return Response.json({
              fallback: true,
              reason: `ai_status_${resp.status}`,
              error: "Could not extract table from image. Please review or paste text manually.",
            });
          }

          const data = await resp.json().catch(() => ({}));
          const rawTable: string = data?.choices?.[0]?.message?.content ?? "";
          if (!rawTable.trim()) {
            return Response.json({
              fallback: true,
              reason: "empty_ocr",
              error: "No size table text detected in image.",
            });
          }

          const structured = parseSizeChartText(rawTable);
          return Response.json({
            fallback: false,
            rawTable,
            ...structured,
          });
        } catch (err: any) {
          return Response.json(
            { fallback: true, error: err?.message || "Size chart extraction failed" },
            { status: 500 },
          );
        }
      },
    },
  },
});
