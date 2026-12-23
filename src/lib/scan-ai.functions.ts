import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Input = z.object({ productId: z.string().uuid() });

const DEFAULT_PROMPT = "Recreate this product as a clean Try-On-ready hero render: isolate the product, remove the original background and replace it with a soft neutral studio backdrop with a subtle ground shadow, even product lighting, photoreal materials, sharp edges, no people, no text, no watermarks. Keep the exact product shape, proportions, color and details.";

function promptForCategory(mode?: string | null, subtype?: string | null): string {
  if (mode === "fashion") {
    if (subtype === "bottom")    return "Isolate the bottom garment (pants / jeans / trousers / skirt / shorts) as a clean front-facing flat-lay style Try-On-ready cutout on a soft neutral backdrop. Remove the original background, mannequin or person. Keep exact fabric color, pattern, stitching, length and shape. Photoreal, even lighting, subtle ground shadow, no text or watermarks.";
    if (subtype === "accessory") return "Isolate this fashion accessory (watch / bag / hat / glasses / shoes / belt) as a clean product render on a soft neutral backdrop. Remove the original background. Keep exact color, material, shape and details. Photoreal, even studio lighting, subtle ground shadow, no text or watermarks.";
    if (subtype === "jewellery") return "Isolate this jewellery piece (necklace / earring / ring / bracelet) as a clean product render on a soft neutral backdrop. Remove the original background. Preserve exact metal finish, gemstone color and sparkle, and proportions. Photoreal, soft studio lighting, sharp details, no text or watermarks.";
    return "Isolate the top garment (shirt / t-shirt / blouse / jacket / dress) as a clean front-facing flat-lay style Try-On-ready cutout on a soft neutral backdrop. Remove any mannequin, person or background. Keep exact fabric color, pattern, stitching and shape. Photoreal, even lighting, subtle ground shadow, no text or watermarks.";
  }
  if (mode === "makeup") {
    return "Recreate this makeup product as a clean studio Try-On-ready hero render on a soft neutral backdrop. Remove the original background. Keep the exact shade, finish (matte / glossy / shimmer), packaging color and label. Photoreal, soft lighting, subtle ground shadow, no people, no extra text.";
  }
  if (mode === "furniture") {
    return "Isolate this furniture / decor item as a clean Try-On-ready product render on a soft neutral backdrop, ready to be placed in a room. Remove the original background and any people. Keep exact shape, material, color and proportions. Photoreal, even lighting, subtle ground shadow, no text or watermarks.";
  }
  return DEFAULT_PROMPT;
}

async function callGeminiHero(dataUrl: string | string[], prompt: string = DEFAULT_PROMPT): Promise<{ mime: string; bytes: Buffer }> {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("Missing LOVABLE_API_KEY");
  const imageUrls = Array.isArray(dataUrl) ? dataUrl : [dataUrl];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  const ai = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    signal: controller.signal,
    headers: {
      "Lovable-API-Key": apiKey,
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-image",
      messages: [{
        role: "user",
        content: [
          { type: "text", text: prompt },
          ...imageUrls.map((url) => ({ type: "image_url", image_url: { url } })),
        ],
      }],
      modalities: ["image", "text"],
    }),
  }).finally(() => clearTimeout(timeout));
  if (!ai.ok) {
    const t = await ai.text();
    throw new Error(`AI error ${ai.status}: ${t.slice(0, 200)}`);
  }
  const aiJson: any = await ai.json();
  const img = aiJson?.choices?.[0]?.message?.images?.[0]?.image_url?.url
    ?? aiJson?.choices?.[0]?.message?.content?.find?.((c: any) => c?.image_url)?.image_url?.url;
  if (!img || typeof img !== "string") throw new Error("AI returned no image");
  const m = img.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) throw new Error("AI image not a data URL");
  return { mime: m[1], bytes: Buffer.from(m[2], "base64") };
}

function pickAngleFrames(frames: Array<{ frame_url: string; frame_number: number }>) {
  if (frames.length <= 4) return frames;
  const indexes = [0, Math.floor((frames.length - 1) / 3), Math.floor(((frames.length - 1) * 2) / 3), frames.length - 1];
  return Array.from(new Set(indexes)).map((i) => frames[i]);
}

async function storagePathToDataUrl(supabase: any, path: string, fallbackMime = "image/jpeg") {
  const { data: signed } = await supabase.storage.from("product-images").createSignedUrl(path, 600);
  if (!signed?.signedUrl) throw new Error("Could not read source image");
  const imgRes = await fetch(signed.signedUrl);
  if (!imgRes.ok) throw new Error(`Could not fetch image (${imgRes.status})`);
  const imgBuf = await imgRes.arrayBuffer();
  const mime = imgRes.headers.get("content-type") || fallbackMime;
  return `data:${mime};base64,${Buffer.from(imgBuf).toString("base64")}`;
}

/**
 * Picks the middle frame from a scan, runs it through Lovable AI Gateway
 * (Gemini image edit) to produce a clean studio hero preview,
 * uploads the result to storage, and updates models_3d + ar_products.
 *
 * NOTE: This produces an AI preview image, not a real GLB. Swap the inner
 * call for a dedicated product visualization service when connected — the
 * rest of the pipeline (storage path, models_3d row, status flow) stays.
 */
export const generate3dPreview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { productId } = data;

    // verify ownership
    const { data: product } = await supabase
      .from("ar_products").select("id, user_id, product_name, ar_mode, ar_subtype")
      .eq("id", productId).maybeSingle();
    if (!product || product.user_id !== userId) throw new Error("Not found");

    // mark generating
    const { data: existing } = await supabase
      .from("models_3d").select("id").eq("product_id", productId).maybeSingle();
    const modelRow = existing?.id
      ? (await supabase.from("models_3d").update({ processing_status: "generating", error_message: null }).eq("id", existing.id).select().single()).data
      : (await supabase.from("models_3d").insert({ product_id: productId, processing_status: "generating" }).select().single()).data;

    await supabase.from("ar_products").update({
      status: "processing", processing_step: "mockup_generation", processing_progress: 72, error_message: null,
    }).eq("id", productId);

    try {
      const { data: frames } = await supabase
        .from("scan_frames").select("frame_url, frame_number")
        .eq("product_id", productId).order("frame_number", { ascending: true });
      if (!frames || frames.length === 0) throw new Error("No scan frames");
      const chosenFrames = pickAngleFrames(frames);
      const dataUrls = await Promise.all(chosenFrames.map((frame) => storagePathToDataUrl(supabase, frame.frame_url)));

      const { mime, bytes } = await callGeminiHero(dataUrls, `${promptForCategory((product as any).ar_mode, (product as any).ar_subtype)} Use all supplied scan angles as reference views for one accurate front-facing Try-On-ready mockup.`);
      const ext = mime === "image/jpeg" ? "jpg" : "png";

      const path = `${userId}/${productId}/preview.${ext}`;
      const { error: upErr } = await supabase.storage.from("product-images")
        .upload(path, bytes, { contentType: mime, upsert: true });
      if (upErr) throw upErr;

      await supabase.from("models_3d").update({
        preview_url: path, processing_status: "done",
      }).eq("id", modelRow!.id);

      await supabase.from("ar_products").update({
        processed_image_url: path,
        status: "ready",
        processing_step: "complete",
        processing_progress: 100,
        error_message: null,
      }).eq("id", productId);

      return { ok: true, previewPath: path };
    } catch (e: any) {
      const { data: fallbackFrames } = await supabase
        .from("scan_frames").select("frame_url, frame_number")
        .eq("product_id", productId).order("frame_number", { ascending: true }).limit(1);
      const fallbackPath = fallbackFrames?.[0]?.frame_url;
      await supabase.from("models_3d").update({
        processing_status: "failed", error_message: String(e?.message ?? e),
      }).eq("id", modelRow!.id);
      if (fallbackPath) {
        await supabase.from("ar_products").update({
          processed_image_url: fallbackPath,
          status: "ready",
          processing_step: "complete_with_fallback",
          processing_progress: 100,
          error_message: String(e?.message ?? e),
        }).eq("id", productId);
        return { ok: false as const, previewPath: fallbackPath, reason: String(e?.message ?? e) };
      }
      await supabase.from("ar_products").update({ status: "failed", error_message: String(e?.message ?? e) }).eq("id", productId);
      throw e;
    }
  });

/**
 * Generate the same AI hero render from a single uploaded product image.
 * Used by the upload page so plain photos become Try-On-ready like scans.
 * On failure, returns ok:false but does NOT mark the product failed — the
 * caller keeps the raw image as a graceful fallback.
 */
export const generateAiHeroFromImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { productId } = data;

    const { data: product } = await supabase
      .from("ar_products").select("id, user_id, original_image_url, ar_mode, ar_subtype")
      .eq("id", productId).maybeSingle();
    if (!product || product.user_id !== userId) throw new Error("Not found");
    if (!product.original_image_url) return { ok: false, reason: "no_image" as const };

    const { data: existing } = await supabase
      .from("models_3d").select("id").eq("product_id", productId).maybeSingle();
    const modelRow = existing?.id
      ? (await supabase.from("models_3d").update({ processing_status: "generating", error_message: null }).eq("id", existing.id).select().single()).data
      : (await supabase.from("models_3d").insert({ product_id: productId, processing_status: "generating" }).select().single()).data;

    await supabase.from("ar_products").update({
      status: "processing", processing_step: "mockup_generation", processing_progress: 70, error_message: null,
    }).eq("id", productId);

    try {
      const dataUrl = await storagePathToDataUrl(supabase, product.original_image_url);

      const { mime, bytes } = await callGeminiHero(dataUrl, promptForCategory((product as any).ar_mode, (product as any).ar_subtype));
      const ext = mime === "image/jpeg" ? "jpg" : "png";
      const path = `${userId}/${productId}/preview.${ext}`;
      const { error: upErr } = await supabase.storage.from("product-images")
        .upload(path, bytes, { contentType: mime, upsert: true });
      if (upErr) throw upErr;

      await supabase.from("models_3d").update({ preview_url: path, processing_status: "done", error_message: null }).eq("id", modelRow!.id);

      await supabase.from("ar_products").update({
        processed_image_url: path,
        status: "ready",
        processing_step: "complete",
        processing_progress: 100,
        error_message: null,
      }).eq("id", productId);
      return { ok: true as const, previewPath: path };
    } catch (e: any) {
      await supabase.from("models_3d").update({ processing_status: "failed", error_message: String(e?.message ?? e) }).eq("id", modelRow!.id);
      await supabase.from("ar_products").update({
        processed_image_url: product.original_image_url,
        status: "ready",
        processing_step: "complete_with_fallback",
        processing_progress: 100,
        error_message: String(e?.message ?? e),
      }).eq("id", productId);
      return { ok: false as const, reason: String(e?.message ?? e) };
    }
  });

const GeminiAnalysisSchema = z.object({
  category: z.enum(["eyewear", "jewellery", "clothing", "furniture"]),
  subtype: z.string().min(1).max(40),
  orientation: z.enum(["front", "side", "three_quarter", "top_down", "unknown"]),
  imageQuality: z.enum(["high", "medium", "low"]),
  recommendedAssetType: z.enum(["2d_overlay", "3d_glb", "ai_photo"]),
  requiredAdditionalImages: z.array(z.string()).default([]),
  processingRecommendations: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1),
});

export const analyzeProductWithGemini = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data: { productId }, context }) => {
    const { supabase, userId } = context;
    const { data: product, error } = await supabase
      .from("ar_products")
      .select("id, user_id, product_name, original_image_url, ar_customization")
      .eq("id", productId)
      .maybeSingle();

    if (error || !product) throw new Error("Product not found");
    if (product.user_id !== userId) throw new Error("Forbidden");

    const curCust = ((product as any).ar_customization || {}) as Record<string, any>;
    if (curCust?.ar_meta?.aiAnalysis) {
      return { ok: true as const, cached: true, analysis: curCust.ar_meta.aiAnalysis };
    }

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return {
        ok: false as const,
        configured: false as const,
        reason: "LOVABLE_API_KEY is not configured in server runtime secrets.",
      };
    }

    if (!product.original_image_url) {
      return { ok: false as const, configured: true as const, reason: "No product image uploaded." };
    }

    const dataUrl = await storagePathToDataUrl(supabase, product.original_image_url);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const ai = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Lovable-API-Key": apiKey,
          "X-Lovable-AIG-SDK": "vercel-ai-sdk",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analyze this e-commerce product image ("${product.product_name}") for AR Virtual Try-On preparation. Return ONLY valid JSON with keys: category ("eyewear"|"jewellery"|"clothing"|"furniture"), subtype (string), orientation ("front"|"side"|"three_quarter"|"top_down"|"unknown"), imageQuality ("high"|"medium"|"low"), recommendedAssetType ("2d_overlay"|"3d_glb"|"ai_photo"), requiredAdditionalImages (string[]), processingRecommendations (string[]), confidence (number 0..1).`,
                },
                { type: "image_url", image_url: { url: dataUrl } },
              ],
            },
          ],
        }),
      }).finally(() => clearTimeout(timeout));

      if (!ai.ok) {
        const t = await ai.text();
        return { ok: false as const, configured: true as const, reason: `Gemini HTTP ${ai.status}: ${t.slice(0, 160)}` };
      }

      const aiJson: any = await ai.json();
      const rawText = aiJson?.choices?.[0]?.message?.content;
      const parsedJson = typeof rawText === "string" ? JSON.parse(rawText) : rawText;
      const analysis = GeminiAnalysisSchema.parse(parsedJson);

      await supabase
        .from("ar_products")
        .update({
          ar_customization: {
            ...curCust,
            ar_meta: {
              ...(curCust.ar_meta || {}),
              aiAnalysis: analysis,
            },
          },
        } as any)
        .eq("id", productId)
        .eq("user_id", userId);

      return { ok: true as const, cached: false, analysis };
    } catch (err: any) {
      return { ok: false as const, configured: true as const, reason: String(err?.message ?? err) };
    }
  });

const ModelVisInput = z.object({
  productId: z.string().uuid(),
  style: z.enum(["studio_editorial", "lifestyle_portrait", "minimalist_room", "ecommerce_lookbook"]),
  pose: z.string().min(2).max(120),
});

export const generateModelVisualization = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ModelVisInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: product } = await supabase
      .from("ar_products")
      .select("id, user_id, product_name, ar_mode, ar_subtype, processed_image_url, original_image_url")
      .eq("id", data.productId)
      .maybeSingle();

    if (!product || product.user_id !== userId) {
      throw new Error("Product not found");
    }

    const srcPath = (product as any).processed_image_url || (product as any).original_image_url;
    if (!srcPath) {
      return { ok: false as const, reason: "Upload a product image first." };
    }

    try {
      const refDataUrl = await storagePathToDataUrl(supabase, srcPath);
      const styleMap: Record<string, string> = {
        studio_editorial: "high-fashion clean studio editorial portrait with soft diffused key lighting",
        lifestyle_portrait: "natural daylight lifestyle photograph in an authentic modern setting",
        minimalist_room: "bright architectural minimalist interior room with natural shadows",
        ecommerce_lookbook: "clean commercial e-commerce lookbook photography on neutral backdrop",
      };
      const prompt = `Create a photorealistic product visualization featuring this exact product ("${product.product_name}", category ${(product as any).ar_mode || "product"}). Scene style: ${styleMap[data.style]}. Pose / framing: ${data.pose}. Preserve the product's exact color, shape, texture, and design details accurately. Do not add text or watermarks.`;
      const { mime, bytes } = await callGeminiHero([refDataUrl], prompt);
      const ext = mime === "image/jpeg" ? "jpg" : "png";
      const outPath = `${userId}/${data.productId}/model-vis-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(outPath, bytes, { contentType: mime });
      if (upErr) throw upErr;

      const { data: signed } = await supabase.storage
        .from("product-images")
        .createSignedUrl(outPath, 3600);

      return {
        ok: true as const,
        storagePath: outPath,
        imageUrl: signed?.signedUrl ?? null,
      };
    } catch (err: any) {
      return {
        ok: false as const,
        reason: String(err?.message ?? err ?? "AI visualization failed"),
      };
    }
  });

