import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { generateAiHeroFromImage } from "@/lib/scan-ai.functions";
import { createProcessingJob, registerAssetVersion, saveCalibration } from "@/lib/ar-pipeline.functions";
import { validateGlbBuffer } from "@/lib/ar/validation";
import { validateClothingGlbBuffer, type ClothingRigReport } from "@/lib/ar/clothing-rig";
import type { ProcessedImagePipelineOutput } from "@/lib/ar/image-processor";
import { suggestInitialCalibration } from "@/lib/ar/auto-pipeline";
import { normalizeAssetUnits } from "@/lib/ar/unit-normalization";
import { getDefaultPlacementProfile } from "@/lib/ar/furniture-alignment";
import type { ArCategory, ArSubtype, AssetValidationResult, ClothingAnchorsNorm } from "@/lib/ar/types";
import { ArLivePreview } from "@/components/ArLivePreview";
import { ColorControl } from "@/components/ColorControl";
import {
  UploadCloud,
  Sparkles,
  Shirt,
  Sofa,
  Glasses,
  Gem,
  Box,
  CheckCircle2,
  AlertTriangle,
  Sliders,
} from "lucide-react";

type LegacyMode = "fashion" | "furniture" | "makeup";
type ArMode = ArCategory;

const SUBTYPE_OPTIONS: Record<ArCategory, { value: ArSubtype; label: string }[]> = {
  eyewear: [
    { value: "glasses", label: "Optical Glasses" },
    { value: "sunglasses", label: "Sunglasses" },
  ],
  jewellery: [
    { value: "ring", label: "Ring" },
    { value: "earrings", label: "Earrings" },
    { value: "necklace", label: "Necklace / Pendant" },
    { value: "bracelet", label: "Bracelet" },
    { value: "watch", label: "Watch" },
  ],
  clothing: [
    { value: "top", label: "Top / Shirt / Jacket" },
    { value: "bottom", label: "Bottom / Trousers" },
  ],
  furniture: [
    { value: "chair", label: "Chair" },
    { value: "sofa", label: "Sofa" },
    { value: "table", label: "Table" },
    { value: "bed", label: "Bed" },
    { value: "cabinet", label: "Cabinet" },
  ],
};

const MODE_INFO: Record<ArCategory, { label: string; desc: string; Icon: typeof Glasses; accept: string; hint: string }> = {
  eyewear: {
    label: "Eyewear AR",
    desc: "Live face-tracked glasses & sunglasses",
    Icon: Glasses,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload front-facing eyewear photo (PNG/WebP/JPG) + optional .glb 3D frame",
  },
  jewellery: {
    label: "Jewellery AR",
    desc: "Rings, watches, bracelets, earrings & necklaces",
    Icon: Gem,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload clean jewellery photo + optional .glb 3D model",
  },
  clothing: {
    label: "Clothing Try-On",
    desc: "Live 2D body-aligned overlay + AI Photo Try-On",
    Icon: Shirt,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload flat-lay or ghost-mannequin garment photo",
  },
  furniture: {
    label: "Furniture / 3D AR",
    desc: "Room-scale WebXR / Scene Viewer / Quick Look",
    Icon: Sofa,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload furniture photo + .glb 3D model for real-world scale",
  },
};

const FONT_OPTIONS = ["Inter", "Space Grotesk", "Plus Jakarta Sans", "DM Sans", "Manrope"];

type UploadSearch = { mode?: ArCategory; subtype?: string };

function mapLegacyMode(m?: string): ArCategory | undefined {
  if (!m) return undefined;
  if (m === "eyewear" || m === "jewellery" || m === "clothing" || m === "furniture") return m;
  if (m === "fashion") return "clothing";
  if (m === "makeup") return "eyewear";
  return undefined;
}

export const Route = createFileRoute("/_authenticated/dashboard/upload")({
  validateSearch: (s: Record<string, unknown>): UploadSearch => {
    const m = s.mode as string | undefined;
    const sub = s.subtype as string | undefined;
    return { mode: mapLegacyMode(m), subtype: sub };
  },
  component: UploadPage,
});

type Size = "small" | "medium" | "large";
type TimelineStep = { label: string; status: "pending" | "active" | "done" | "error"; at?: string; error?: string };
type UploadLog = { label: string; value: string; at: string };

const stamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const initialTimeline = (): TimelineStep[] => [
  { label: "Upload", status: "pending" },
  { label: "Scanning", status: "pending" },
  { label: "Angle capture", status: "pending" },
  { label: "Mockup generation", status: "pending" },
  { label: "Try-On render", status: "pending" },
];

const PRESET_COLORS = ["#0B1220", "#0EA5E9", "#38BDF8", "#7C3AED", "#10B981", "#F59E0B", "#EF4444", "#FFFFFF"];
const GRADIENT_PRESETS = [
  { name: "Ocean", from: "#0369A1", to: "#38BDF8" },
  { name: "Sunset", from: "#F59E0B", to: "#EF4444" },
  { name: "Violet", from: "#7C3AED", to: "#EC4899" },
  { name: "Forest", from: "#065F46", to: "#10B981" },
  { name: "Midnight", from: "#0B1220", to: "#4338CA" },
  { name: "Candy", from: "#EC4899", to: "#38BDF8" },
];

function UploadPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const generateHero = useServerFn(generateAiHeroFromImage);
  const registerVersion = useServerFn(registerAssetVersion);
  const createJob = useServerFn(createProcessingJob);
  const persistCalibration = useServerFn(saveCalibration);
  const [plan, setPlan] = useState<"free" | "starter" | "growth">("free");
  const [file, setFile] = useState<File | null>(null);
  const [autoPipeline, setAutoPipeline] = useState<ProcessedImagePipelineOutput | null>(null);
  const [useTransparentCutout, setUseTransparentCutout] = useState(true);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [glbFile, setGlbFile] = useState<File | null>(null);
  const [glbValidation, setGlbValidation] = useState<AssetValidationResult | null>(null);
  const [clothingRigReport, setClothingRigReport] = useState<ClothingRigReport | null>(null);
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [extraPreviews, setExtraPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<TimelineStep[]>(initialTimeline);
  const [logs, setLogs] = useState<UploadLog[]>([]);
  const [arMode, setArMode] = useState<ArMode>(search.mode ?? "eyewear");
  const [subtype, setSubtype] = useState<ArSubtype>(
    (search.subtype as ArSubtype) ?? SUBTYPE_OPTIONS[search.mode ?? "eyewear"][0].value,
  );

  // Category-specific physical dimensions (optional, improves real-world scale & calibration)
  const [dimWidth, setDimWidth] = useState<string>("");
  const [dimHeight, setDimHeight] = useState<string>("");
  const [dimDepth, setDimDepth] = useState<string>("");
  const [frameWidthMm, setFrameWidthMm] = useState<string>("140");
  const [bridgeWidthMm, setBridgeWidthMm] = useState<string>("18");
  const [templeLengthMm, setTempleLengthMm] = useState<string>("145");
  const [ringSizeMm, setRingSizeMm] = useState<string>("17.3");
  const [ringFinger, setRingFinger] = useState<"index" | "middle" | "ring" | "pinky">("ring");

  // 4-point clothing anchor pins (normalized 0..1) for Mode A live 2D body-aligned try-on
  const [activePin, setActivePin] = useState<keyof Pick<ClothingAnchorsNorm, "leftShoulder" | "rightShoulder" | "leftHip" | "rightHip">>("leftShoulder");
  const [clothingAnchors, setClothingAnchors] = useState<ClothingAnchorsNorm>({
    leftShoulder: [0.28, 0.16],
    rightShoulder: [0.72, 0.16],
    leftHip: [0.3, 0.85],
    rightHip: [0.7, 0.85],
  });
  const anchorCanvasRef = useRef<HTMLDivElement | null>(null);

  // If user came from /dashboard/create, lock the mode picker to that choice.
  const modeLocked = !!search.mode;

  const [colors, setColors] = useState<string[]>([]);
  const [newColor, setNewColor] = useState("#0EA5E9");

  const [label, setLabel] = useState("View Try-On");
  const [useGradient, setUseGradient] = useState(false);
  const [bg, setBg] = useState("#0369A1");
  const [bg2, setBg2] = useState("#38BDF8");
  const [fg, setFg] = useState("#FFFFFF");
  const [radius, setRadius] = useState(14);
  const [size, setSize] = useState<Size>("medium");
  const [showBranding, setShowBranding] = useState(true);

  // Try-On Page customization (paid)
  const [pageBg, setPageBg] = useState("#000000");
  const [fontColor, setFontColor] = useState("#FFFFFF");
  const [accentColor, setAccentColor] = useState("#38BDF8");
  const [overlayColor, setOverlayColor] = useState("rgba(255,255,255,0.14)");
  const [arButtonRadius, setArButtonRadius] = useState(14);
  const [arButtonShadow, setArButtonShadow] = useState(true);
  const [customButtonText, setCustomButtonText] = useState("View in Your Space");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [defaultCamera, setDefaultCamera] = useState<"front" | "back">("back");
  const [showProductName, setShowProductName] = useState(true);

  const isPaid = plan !== "free";

  const log = (label: string, value: string) => setLogs((items) => [{ label, value, at: stamp() }, ...items].slice(0, 8));
  const markStep = (label: string, status: TimelineStep["status"], error?: string) => {
    setTimeline((items) => items.map((item) => item.label === label ? { ...item, status, at: stamp(), error } : item));
  };

  useEffect(() => {
    if (!user) return;
    supabase.from("user_plans").select("plan").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      const p = (data?.plan as any) ?? "free";
      setPlan(p);
    });
  }, [user]);

  const onFile = async (f: File | null) => {
    if (!f) return;
    const okType = ["image/jpeg", "image/png", "image/webp"].includes(f.type);
    if (!okType) { toast.error("Use JPG, PNG or WebP for the product photo"); return; }
    if (f.size > 15 * 1024 * 1024) { toast.error("Max 15MB for product photo"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    if (!name) setName(f.name.replace(/\.[^.]+$/, ""));

    setAnalyzingImage(true);
    try {
      const { runClientAutoAssetPipeline } = await import("@/lib/ar/image-processor");
      const out = await runClientAutoAssetPipeline(
        f,
        modeLocked ? arMode : undefined,
        modeLocked ? subtype : undefined,
        !!glbFile,
      );
      if (!out.validation.valid) {
        const err = out.validation.checks.find((c) => !c.passed && c.severity === "error");
        toast.error(err?.detail || "Product photo failed quality validation.");
        setAutoPipeline(out);
        return;
      }
      setAutoPipeline(out);
      if (!modeLocked && out.detection.confidence !== "low") {
        setArMode(out.detection.category);
        setSubtype(out.detection.subtype);
      }
      if (out.suggestion.clothingAnchors) {
        setClothingAnchors(out.suggestion.clothingAnchors);
      }
      if (out.backgroundRemoved) {
        setUseTransparentCutout(true);
        toast.success(
          `Prepared transparent AR cutout (${Math.round(out.removedRatio * 100)}% background removed) · ${out.detection.category}`,
        );
      } else {
        toast.success(`Analyzed image · ${out.analysis.width}×${out.analysis.height}px · QA ${out.validation.score}/100`);
      }
    } catch (err) {
      console.warn("[upload] auto-pipeline fallback:", err);
    } finally {
      setAnalyzingImage(false);
    }
  };

  const onGlbFile = async (f: File | null) => {
    if (!f) return;
    const isGlb = /\.(glb|gltf)$/i.test(f.name) || f.type === "model/gltf-binary" || f.type === "model/gltf+json";
    if (!isGlb) {
      toast.error("Please select a .glb or .gltf 3D model file");
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      toast.error("3D model exceeds 50MB limit");
      return;
    }
    const buffer = await f.arrayBuffer();
    if (arMode === "clothing") {
      const rigRep = validateClothingGlbBuffer(buffer, 50 * 1024 * 1024);
      setClothingRigReport(rigRep);
      setGlbValidation(rigRep.glbValidation);
      if (rigRep.classification === "INVALID_ASSET") {
        toast.error(rigRep.warnings[0] || "Invalid 3D GLB asset");
        setGlbFile(null);
        return;
      }
      setGlbFile(f);
      if (rigRep.classification === "RIGGED_COMPATIBLE") {
        toast.success(`Rigged 3D garment detected (${rigRep.boneCount} bones) · Ready for Live 3D Body AR`);
      } else {
        toast.warning("Static 3D mesh (no skeleton). 3D preview & AI Photo Try-On supported; live body deformation requires a rigged GLB.");
      }
      return;
    }

    setClothingRigReport(null);
    const validation = validateGlbBuffer(buffer, arMode, 50 * 1024 * 1024);
    setGlbValidation(validation);
    if (!validation.valid) {
      const errCheck = validation.checks.find((c) => !c.passed && c.severity === "error");
      toast.error(errCheck?.detail || "Invalid 3D GLB asset");
      setGlbFile(null);
      return;
    }
    setGlbFile(f);
    toast.success(`GLB validated · ${(validation.triangleCount ?? 0).toLocaleString()} triangles · QA ${validation.score}/100`);
  };

  const onExtraFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const okType = (f: File) => ["image/jpeg", "image/png", "image/webp"].includes(f.type);
    const next: File[] = [];
    Array.from(files).forEach((f) => {
      if (!okType(f)) { toast.error("Extra angles must be JPG / PNG / WebP"); return; }
      if (f.size > 10 * 1024 * 1024) { toast.error(`${f.name} too large (max 10MB)`); return; }
      next.push(f);
    });
    const combined = [...extraFiles, ...next].slice(0, 4);
    setExtraFiles(combined);
    setExtraPreviews(combined.map((f) => URL.createObjectURL(f)));
  };

  const removeExtra = (idx: number) => {
    const next = extraFiles.filter((_, i) => i !== idx);
    setExtraFiles(next);
    setExtraPreviews(next.map((f) => URL.createObjectURL(f)));
  };



  const addColor = () => {
    if (colors.includes(newColor)) return;
    setColors([...colors, newColor]);
  };

  const upload = async () => {
    if ((!file && !glbFile) || !user) return;
    setBusy(true);
    setTimeline(initialTimeline());
    setLogs([]);
    try {
      let path: string | null = null;
      let processedPath: string | null = null;
      if (file) {
        setStep("Uploading product photo...");
        markStep("Upload", "active");
        log("Upload", `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)}MB`);
        const ext = file.name.split(".").pop();
        path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("product-images").upload(path, file, {
          contentType: file.type || undefined,
        });
        if (upErr) throw upErr;

        if (useTransparentCutout && autoPipeline?.processedFile) {
          setStep("Uploading transparent AR cutout...");
          processedPath = `${user.id}/${crypto.randomUUID()}-ar.png`;
          const { error: cutErr } = await supabase.storage.from("product-images").upload(processedPath, autoPipeline.processedFile, {
            contentType: "image/png",
          });
          if (cutErr) {
            log("Cutout", "Fell back to original image");
            processedPath = path;
          } else {
            log("AR Cutout", `Transparent PNG uploaded (${Math.round((autoPipeline.removedRatio || 0) * 100)}% BG removed)`);
          }
        } else {
          processedPath = path;
        }
      }

      let glbPath: string | null = null;
      let effectiveGlbFile: File | null = glbFile;
      let effectiveGlbValidation: AssetValidationResult | null = glbValidation;
      let modelKind: "manual_glb" | "2.5d_textured_glb" | undefined = glbFile ? "manual_glb" : undefined;

      // Auto-generate a real, binary 2.5D textured GLB in-browser when merchant uploads a photo without a manual .glb
      const needsAutoGlb =
        !effectiveGlbFile &&
        file &&
        (arMode === "eyewear" ||
          arMode === "furniture" ||
          (arMode === "jewellery" && subtype !== "necklace"));

      if (needsAutoGlb) {
        try {
          setStep("Generating 3D AR model (.glb)...");
          markStep("Scanning", "done");
          markStep("Angle capture", "active");
          const { generate25dGlbFromImage } = await import("@/lib/ar/glb-generator");
          const gen = await generate25dGlbFromImage({
            source: (useTransparentCutout && autoPipeline?.processedFile) ? autoPipeline.processedFile : file!,
            productName: name || file!.name,
            category: arMode,
            subtype,
            dimensionsCm: {
              width: dimWidth ? Number(dimWidth) : undefined,
              height: dimHeight ? Number(dimHeight) : undefined,
              depth: dimDepth ? Number(dimDepth) : undefined,
              frameWidthMm: frameWidthMm ? Number(frameWidthMm) : undefined,
              ringSizeMm: ringSizeMm ? Number(ringSizeMm) : undefined,
            },
          });
          effectiveGlbFile = gen.glbFile;
          effectiveGlbValidation = gen.validation;
          modelKind = "2.5d_textured_glb";
          log("Auto 3D GLB", `Generated ${(gen.glbFile.size / 1024).toFixed(0)}KB · QA ${gen.validation.score}/100`);
          markStep("Angle capture", "done");
        } catch (genErr) {
          console.warn("[upload] auto 2.5D GLB fallback skipped:", genErr);
          log("Auto 3D GLB", "Skipped (using 2D asset)");
        }
      }

      if (effectiveGlbFile) {
        setStep("Uploading 3D GLB model...");
        markStep("Upload", "active");
        log("3D Model", `${effectiveGlbFile.name} · ${(effectiveGlbFile.size / 1024 / 1024).toFixed(2)}MB`);
        const glbExt = effectiveGlbFile.name.split(".").pop() || "glb";
        glbPath = `${user.id}/${crypto.randomUUID()}.${glbExt}`;
        const { error: glbErr } = await supabase.storage.from("product-images").upload(glbPath, effectiveGlbFile, {
          contentType: effectiveGlbFile.type || "model/gltf-binary",
        });
        if (glbErr) throw glbErr;
      }
      markStep("Upload", "done");

      // Upload any vendor multi-angle photos (back/side/detail) in parallel
      const extraPaths: string[] = [];
      if (extraFiles.length > 0) {
        log("Angles", `Uploading ${extraFiles.length} extra angle${extraFiles.length === 1 ? "" : "s"}`);
        const results = await Promise.all(extraFiles.map(async (f) => {
          const e = f.name.split(".").pop();
          const p = `${user.id}/${crypto.randomUUID()}.${e}`;
          const { error } = await supabase.storage.from("product-images").upload(p, f, { contentType: f.type });
          if (error) { log("Angle error", error.message); return null; }
          return p;
        }));
        for (const p of results) if (p) extraPaths.push(p);
      }

      const dimensionsPayload: Record<string, unknown> = {};
      if (arMode === "furniture") {
        if (dimWidth) dimensionsPayload.width = Number(dimWidth);
        if (dimHeight) dimensionsPayload.height = Number(dimHeight);
        if (dimDepth) dimensionsPayload.depth = Number(dimDepth);
      } else if (arMode === "eyewear") {
        if (frameWidthMm) dimensionsPayload.frameWidthMm = Number(frameWidthMm);
        if (bridgeWidthMm) dimensionsPayload.bridgeWidthMm = Number(bridgeWidthMm);
        if (templeLengthMm) dimensionsPayload.templeLengthMm = Number(templeLengthMm);
      } else if (arMode === "jewellery" && subtype === "ring") {
        if (ringSizeMm) dimensionsPayload.ringSizeMm = Number(ringSizeMm);
        dimensionsPayload.finger = ringFinger;
      }

      const hasGlb = !!glbPath;
      const hasTransparent2dReady =
        (arMode === "eyewear" || arMode === "jewellery" || arMode === "clothing") &&
        !!processedPath &&
        (autoPipeline?.backgroundRemoved || autoPipeline?.analysis.hasExistingTransparency);

      const unitNorm =
        hasGlb && effectiveGlbValidation?.boundingBox?.size
          ? normalizeAssetUnits({
              category: arMode,
              subtype,
              boundingBoxSize: effectiveGlbValidation.boundingBox.size,
              eyewear: arMode === "eyewear" ? (dimensionsPayload as any) : undefined,
              jewellery: arMode === "jewellery" ? (dimensionsPayload as any) : undefined,
              dimensionsCm: arMode === "furniture" ? (dimensionsPayload as any) : undefined,
            })
          : null;
      const placementProfile = arMode === "furniture" ? getDefaultPlacementProfile(subtype) : undefined;

      setStep("Saving product...");
      markStep("Scanning", hasGlb || hasTransparent2dReady ? "done" : "active");
      const insertPayload = {
        user_id: user.id,
        product_name: name || "Untitled Product",
        original_image_url: path,
        processed_image_url: processedPath ?? path,
        glb_url: glbPath,
        ar_mode: arMode,
        ar_category: arMode,
        ar_subtype: subtype ?? null,
        status: hasGlb || hasTransparent2dReady || !path ? "ready" : "processing",
        processing_step: hasGlb || hasTransparent2dReady ? "complete" : "image_uploaded",
        processing_progress: hasGlb || hasTransparent2dReady ? 100 : 25,
        file_size_bytes: (file?.size ?? 0) + (glbFile?.size ?? 0),
        dominant_color: bg,
        button_label: label,
        button_bg_color: bg,
        button_text_color: fg,
        button_border_radius: radius,
        button_size: size,
        is_public: true,
        product_colors: colors,
        extra_images: extraPaths,
        use_gradient: useGradient,
        gradient_from: bg,
        gradient_to: bg2,
        show_branding: showBranding,
        ar_customization: {
          page_bg: pageBg,
          font_color: fontColor,
          accent_color: accentColor,
          overlay_color: overlayColor,
          button_radius: arButtonRadius,
          button_shadow: arButtonShadow,
          custom_button_text: customButtonText,
          font_family: fontFamily,
          default_camera: arMode === "furniture" ? defaultCamera : "front",
          show_product_name: showProductName,
          ar_meta: {
            category: arMode,
            subtype,
            modelKind,
            clothingRigStatus: clothingRigReport?.classification,
            mappedBones: clothingRigReport?.mappedBones,
            dimensionsCm: Object.keys(dimensionsPayload).length ? dimensionsPayload : undefined,
            glbValidation: effectiveGlbValidation ?? undefined,
            clothingAnchors: arMode === "clothing" ? clothingAnchors : undefined,
            asset_unit: unitNorm?.detectedUnit,
            unit_scale_factor: unitNorm?.unitScaleFactor,
            placement_profile: placementProfile,
          },
        },
      };
      let { data: created, error: insErr } = await supabase
        .from("ar_products")
        .insert(insertPayload as any)
        .select()
        .single();
      if (insErr && /check constraint|ar_mode|ar_category|schema cache|does not exist/i.test(insErr.message)) {
        const { ar_category: _omitCat, ...legacyPayload } = insertPayload;
        const retry = await supabase
          .from("ar_products")
          .insert({
            ...legacyPayload,
            ar_mode: arMode === "furniture" ? "furniture" : "fashion",
          } as any)
          .select()
          .single();
        created = retry.data;
        insErr = retry.error;
      }
      if (insErr || !created) throw insErr ?? new Error("Failed to create product");
      log("Product", `Created ${created.id}`);

      // Record initial asset version & calibration in our normalized pipeline tables
      try {
        await registerVersion({
          data: {
            productId: created.id,
            assetType: glbPath ? "glb" : "processed_png",
            storagePath: (glbPath || processedPath || path) as string,
            fileSizeBytes: (effectiveGlbFile?.size ?? (useTransparentCutout ? autoPipeline?.processedFile?.size : undefined) ?? file?.size ?? 0),
            validationResult: ((effectiveGlbValidation ?? autoPipeline?.validation) as unknown as Record<string, unknown>) ?? {
              valid: true,
              score: 85,
              checks: [],
            },
            qualityScore: effectiveGlbValidation?.score ?? autoPipeline?.validation.score ?? 85,
            publishImmediately: !!glbPath || hasTransparent2dReady,
          },
        });
        const activeSuggestion = autoPipeline
          ? suggestInitialCalibration({
              category: arMode,
              subtype,
              foregroundBox: autoPipeline.analysis.foregroundBox,
              hasGlb,
            })
          : null;
        if (activeSuggestion || arMode === "clothing") {
          await persistCalibration({
            data: {
              productId: created.id,
              category: arMode,
              subtype,
              anchorType: activeSuggestion?.anchorType ?? (arMode === "clothing" ? "torso" : "noseBridge"),
              transform: activeSuggestion?.transform ?? { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
              dimensionsCm:
                arMode === "furniture"
                  ? {
                      width: dimWidth ? Number(dimWidth) : undefined,
                      height: dimHeight ? Number(dimHeight) : undefined,
                      depth: dimDepth ? Number(dimDepth) : undefined,
                    }
                  : undefined,
              categoryParams: arMode === "clothing" ? { clothingAnchors } : undefined,
              publish: !!glbPath || hasTransparent2dReady,
            },
          });
        }
        await createJob({
          data: {
            productId: created.id,
            category: arMode,
            jobType: glbPath ? "glb_optimization" : "asset_preparation",
            inputMeta: {
              subtype,
              hasGlb,
              hasPhoto: !!path,
              backgroundRemoved: !!autoPipeline?.backgroundRemoved,
            },
          },
        });
      } catch (pipeErr) {
        console.warn("[upload] pipeline metadata hook warning:", pipeErr);
      }

      // For image uploads without a pre-built GLB or transparent 2D cutout, run the AI hero pass
      if (path && !hasGlb && !hasTransparent2dReady) {
        markStep("Scanning", "done");
        markStep("Angle capture", "done");
        markStep("Mockup generation", "active");
        setStep("AI is preparing your Try-On preview...");
        log("AI", "Generating Try-On-ready mockup");
        try {
          const result = await generateHero({ data: { productId: created.id } });
          markStep("Mockup generation", "done");
          log("Mockup", result.ok ? "AI mockup ready" : `Raw image fallback · ${result.reason}`);
        } catch (e) {
          console.warn("[upload] AI hero failed, keeping raw image", e);
          markStep("Mockup generation", "error", e instanceof Error ? e.message : String(e));
          toast.warning("Try-On preview kept the original image (AI cleanup unavailable).");
        }
      } else {
        markStep("Scanning", "done");
        markStep("Angle capture", "done");
        markStep("Mockup generation", "done");
      }

      markStep("Try-On render", "done");

      toast.success("Try-On product created");
      setCreatedId(created.id);
    } catch (e: any) {
      const msg = e.message ?? "Upload failed";
      markStep("Upload", "error", msg);
      log("Error", msg);
      toast.error(e.message ?? "Upload failed");
    } finally { setBusy(false); setStep(""); }
  };


  const origin = typeof window !== "undefined" ? window.location.origin : "https://your-domain.com";
  const productId = createdId ?? "PRODUCT_ID";
  const htmlSnippet = `<script src="${origin}/widget.js" data-product-id="${productId}"></script>`;
  const liquidSnippet = `{% comment %} Easibie Try-On — paste in product template {% endcomment %}\n<script\n  src="${origin}/widget.js"\n  data-product-id="${productId}"\n  data-label="${label}"\n></script>`;

  const sizePad = useMemo(() => size === "small" ? "10px 18px" : size === "large" ? "18px 36px" : "14px 28px", [size]);
  const sizeFs = useMemo(() => size === "small" ? "13px" : size === "large" ? "17px" : "15px", [size]);
  const btnBg = useGradient ? `linear-gradient(135deg, ${bg} 0%, ${bg2} 100%)` : bg;

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key); setTimeout(() => setCopied(null), 1500);
    toast.success("Copied to clipboard");
  };

  return (
    <DashboardShell title="New Try-On Product">
      <div className="mb-6 rounded-2xl p-4 text-white" style={{ background: "linear-gradient(135deg,#0369A1,#38BDF8)", boxShadow: "0 18px 40px -18px rgba(2,132,199,0.55)" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: "rgba(255,255,255,0.15)" }}><Sparkles size={18} /></div>
          <div className="flex-1">
            <div className="text-sm font-bold">Tip — upload multiple angles for best results</div>
            <div className="text-xs opacity-80">Front, back, side and detail photos help our AI generate accurate try-ons.</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: image upload + colors */}
        <div className="bg-card rounded-2xl p-6 glow-card">
          {modeLocked ? (
            <div className="p-3 rounded-xl flex items-center justify-between gap-3"
              style={{ background: "linear-gradient(135deg, rgba(2,132,199,0.08), rgba(56,189,248,0.04))", border: "1px solid rgba(2,132,199,0.18)" }}>
              <div className="text-sm">
                <div className="font-semibold text-ink">{MODE_INFO[arMode].label}{subtype ? ` · ${subtype}` : ""}</div>
                <div className="text-[11px]" style={{ color: "var(--ink-soft)" }}>{MODE_INFO[arMode].desc}</div>
              </div>
              <select
                value={subtype}
                onChange={(e) => setSubtype(e.target.value as ArSubtype)}
                className="text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-ink"
              >
                {SUBTYPE_OPTIONS[arMode].map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <h4 className="text-ink">1. Choose AR Category</h4>
              <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>Each category uses a specialized Live AR / 3D engine.</p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(Object.keys(MODE_INFO) as ArMode[]).map((m) => {
                  const info = MODE_INFO[m];
                  const Icon = info.Icon;
                  const active = arMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setArMode(m);
                        setSubtype(SUBTYPE_OPTIONS[m][0].value);
                      }}
                      className="text-left p-3 rounded-xl border transition-all"
                      style={{
                        borderColor: active ? "var(--primary)" : "var(--border)",
                        background: active ? "linear-gradient(135deg, rgba(2,132,199,0.10), rgba(56,189,248,0.06))" : "#fff",
                        boxShadow: active ? "0 8px 24px -12px rgba(2,132,199,0.45)" : "none",
                      }}
                    >
                      <div className="flex items-center gap-2 text-ink">
                        <Icon size={16} className={active ? "text-primary" : "text-slate-500"} />
                        <span className="text-sm font-semibold">{info.label}</span>
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: "var(--ink-soft)" }}>{info.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">
                <label className="text-xs text-muted uppercase tracking-wide">Product Subtype</label>
                <select
                  value={subtype}
                  onChange={(e) => setSubtype(e.target.value as ArSubtype)}
                  className="input-base mt-1"
                >
                  {SUBTYPE_OPTIONS[arMode].map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <h4 className="text-ink mt-6">2. Product image</h4>
          <label className="block mt-3">
            <div
              className="border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors hover:border-primary bg-soft"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0] ?? null); }}
            >
              {analyzingImage ? (
                <div className="py-6 text-sm text-slate-600">Analyzing image &amp; preparing AR cutout…</div>
              ) : (useTransparentCutout && autoPipeline?.processedPreviewUrl) || preview ? (
                <img
                  src={useTransparentCutout && autoPipeline?.processedPreviewUrl ? autoPipeline.processedPreviewUrl : preview!}
                  alt="preview"
                  className="max-h-56 mx-auto object-contain rounded-lg"
                  style={
                    useTransparentCutout && autoPipeline?.processedPreviewUrl
                      ? { backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)", backgroundSize: "12px 12px" }
                      : undefined
                  }
                />
              ) : (
                <>
                  <UploadCloud size={44} className="mx-auto text-primary" />
                  <div className="mt-3 font-display text-lg text-ink">Drop a product photo here</div>
                  <p className="text-sm mt-1">{MODE_INFO[arMode].hint}. Max 15MB.</p>
                </>
              )}
              <input type="file" accept={MODE_INFO[arMode].accept} hidden onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
            </div>
          </label>

          {/* Automatic Image Analysis & Category Readiness Card */}
          {autoPipeline && (
            <div className="mt-4 p-4 rounded-2xl border border-sky-200 bg-sky-50/60 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">
                  Auto-Pipeline · {autoPipeline.analysis.width}×{autoPipeline.analysis.height}px · QA {autoPipeline.validation.score}/100
                </span>
                <span className="rounded-full bg-white border border-sky-200 px-2.5 py-0.5 text-[11px] font-medium text-[#0369A1]">
                  {autoPipeline.detection.confidence === "high"
                    ? `Detected: ${autoPipeline.detection.category} (${autoPipeline.detection.subtype})`
                    : `Category: ${arMode} (${subtype})`}
                </span>
              </div>

              {autoPipeline.backgroundRemoved && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-sky-100 px-3 py-2">
                  <span className="text-slate-700">
                    Transparent AR PNG prepared ({Math.round(autoPipeline.removedRatio * 100)}% studio background removed)
                  </span>
                  <button
                    type="button"
                    onClick={() => setUseTransparentCutout((v) => !v)}
                    className="font-semibold text-[#155EEF] hover:underline shrink-0"
                  >
                    {useTransparentCutout ? "Use original instead" : "Use transparent PNG"}
                  </button>
                </div>
              )}

              {(() => {
                const s = suggestInitialCalibration({
                  category: arMode,
                  subtype,
                  foregroundBox: autoPipeline.analysis.foregroundBox,
                  hasGlb: !!glbFile,
                });
                return (
                  <div className="space-y-1 text-slate-600">
                    <div className="font-medium text-ink">{s.summary}</div>
                    {s.merchantActionRequired.map((act) => (
                      <div key={act}>• {act}</div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Optional 3D GLB Upload + Real Binary Validation */}
          <div className="mt-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Box size={16} className="text-primary" />
                <span>3D Model (.glb / .gltf){arMode === "furniture" ? " — Recommended for Room AR" : " — Optional"}</span>
              </div>
              <label className="text-xs font-semibold text-primary cursor-pointer hover:underline">
                {glbFile ? "Replace GLB" : "Upload GLB"}
                <input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" hidden onChange={(e) => onGlbFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            {glbFile && glbValidation && (
              <div className="mt-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink flex items-center gap-1.5">
                    {glbValidation.valid ? <CheckCircle2 size={14} className="text-emerald-600" /> : <AlertTriangle size={14} className="text-amber-600" />}
                    {glbFile.name}
                  </span>
                  <span className="font-mono font-semibold text-primary">QA {glbValidation.score}/100</span>
                </div>
                {(glbValidation.meshCount !== undefined || glbValidation.triangleCount !== undefined) && (
                  <div className="text-slate-500">
                    {glbValidation.meshCount ?? 0} meshes · {(glbValidation.triangleCount ?? 0).toLocaleString()} triangles
                  </div>
                )}
                {glbValidation.checks
                  .filter((c) => !c.passed)
                  .map((c) => (
                    <div key={c.name} className="text-amber-700">• {c.name}: {c.detail}</div>
                  ))}
              </div>
            )}
          </div>

          {/* Category-Specific Physical Dimensions */}
          <div className="mt-4 p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <div className="text-sm font-semibold text-ink flex items-center gap-2">
              <Sliders size={15} className="text-primary" />
              <span>Physical Dimensions & Calibration</span>
            </div>
            {arMode === "eyewear" && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] text-muted">Frame Width (mm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={frameWidthMm} onChange={(e) => setFrameWidthMm(e.target.value)} placeholder="140" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Bridge (mm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={bridgeWidthMm} onChange={(e) => setBridgeWidthMm(e.target.value)} placeholder="18" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Temple (mm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={templeLengthMm} onChange={(e) => setTempleLengthMm(e.target.value)} placeholder="145" />
                </div>
              </div>
            )}
            {arMode === "furniture" && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] text-muted">Width (cm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={dimWidth} onChange={(e) => setDimWidth(e.target.value)} placeholder="85" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Height (cm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={dimHeight} onChange={(e) => setDimHeight(e.target.value)} placeholder="78" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Depth (cm)</label>
                  <input type="number" className="input-base mt-1 text-sm" value={dimDepth} onChange={(e) => setDimDepth(e.target.value)} placeholder="80" />
                </div>
              </div>
            )}
            {arMode === "jewellery" && subtype === "ring" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-muted">Inner Diameter (mm)</label>
                  <input type="number" step="0.1" className="input-base mt-1 text-sm" value={ringSizeMm} onChange={(e) => setRingSizeMm(e.target.value)} placeholder="17.3" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Default Finger</label>
                  <select className="input-base mt-1 text-sm" value={ringFinger} onChange={(e) => setRingFinger(e.target.value as typeof ringFinger)}>
                    <option value="ring">Ring finger</option>
                    <option value="index">Index finger</option>
                    <option value="middle">Middle finger</option>
                    <option value="pinky">Pinky finger</option>
                  </select>
                </div>
              </div>
            )}
            {arMode === "clothing" && preview && (
              <div className="space-y-2">
                <div className="text-xs text-slate-600">
                  Mode A Live Pose Anchors: select a pin and click on the garment photo to place shoulder & hem points.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["leftShoulder", "rightShoulder", "leftHip", "rightHip"] as const).map((pin) => (
                    <button
                      key={pin}
                      type="button"
                      onClick={() => setActivePin(pin)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                        activePin === pin ? "bg-[#155EEF] text-white border-[#155EEF]" : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {pin.replace(/([A-Z])/g, " $1")}
                    </button>
                  ))}
                </div>
                <div
                  ref={anchorCanvasRef}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.max(0, Math.min(1, Number(((e.clientX - rect.left) / rect.width).toFixed(3))));
                    const y = Math.max(0, Math.min(1, Number(((e.clientY - rect.top) / rect.height).toFixed(3))));
                    setClothingAnchors((prev) => ({ ...prev, [activePin]: [x, y] }));
                  }}
                  className="relative w-full max-w-[260px] mx-auto rounded-xl overflow-hidden border border-slate-200 cursor-crosshair bg-slate-50"
                >
                  <img src={preview} alt="Anchor pin canvas" className="w-full h-auto block select-none pointer-events-none" />
                  {(["leftShoulder", "rightShoulder", "leftHip", "rightHip"] as const).map((pin) => {
                    const [px, py] = clothingAnchors[pin];
                    return (
                      <span
                        key={pin}
                        title={pin}
                        className={`absolute w-3.5 h-3.5 -ml-1.5 -mt-1.5 rounded-full border-2 border-white shadow ${
                          activePin === pin ? "bg-[#155EEF] scale-125" : "bg-emerald-500"
                        }`}
                        style={{ left: `${px * 100}%`, top: `${py * 100}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {true && (
            <div className="mt-5 p-4 rounded-2xl" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.05), rgba(56,189,248,0.05))", border: "1px solid rgba(124,58,237,0.18)" }}>
              <div className="text-sm font-semibold text-ink">Extra angles (optional · max 4)</div>
              <p className="text-xs mt-1" style={{ color: "var(--ink-soft)" }}>
                Add back, side or detail photos. The more angles you upload, the more accurate the AI try-on / placement will look.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {extraPreviews.map((src, i) => (
                  <div key={src} className="relative w-20 h-20 rounded-xl overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                    <img src={src} alt={`angle ${i + 1}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeExtra(i)}
                      className="absolute -top-1 -right-1 h-5 px-1.5 rounded-full bg-black text-white grid place-items-center text-[9px]">Remove</button>
                  </div>
                ))}
                {extraFiles.length < 4 && (
                  <label className="w-20 h-20 rounded-xl border-2 border-dashed grid place-items-center cursor-pointer text-primary"
                    style={{ borderColor: "var(--primary)" }}>
                    <span className="text-xs font-semibold">Add</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => onExtraFiles(e.target.files)} />
                  </label>
                )}
              </div>
            </div>
          )}



          <div className="mt-6">
            <label className="text-xs text-muted uppercase tracking-wide">Product name</label>
            <input className="input-base mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Modern Lounge Chair" />
          </div>

          {/* Available colors removed — variants live on the product page */}
        </div>

        {/* Right: button customization + live preview */}
        <div className="bg-card rounded-2xl p-6 glow-card">
          <h4 className="text-ink">2. Customize your Try-On button</h4>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-xs text-muted uppercase tracking-wide">Button label</label>
              <input className="input-base mt-1" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} />
            </div>

            <div className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(2,132,199,0.06), rgba(56,189,248,0.06))", border: "1px solid rgba(2,132,199,0.15)" }}>
              <Toggle label="Use gradient" checked={useGradient} onChange={setUseGradient} hint="Blend two colors smoothly." />

              {useGradient && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {GRADIENT_PRESETS.map((g) => (
                    <button key={g.name} type="button" onClick={() => { setBg(g.from); setBg2(g.to); }}
                      className="w-9 h-9 rounded-full border-2 transition-transform hover:scale-110"
                      title={g.name}
                      style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})`, borderColor: bg === g.from && bg2 === g.to ? "var(--primary)" : "rgba(255,255,255,0.7)" }} />
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ColorControl label={useGradient ? "Gradient start" : "Background"} value={bg} onChange={setBg} />
              {useGradient
                ? <ColorControl label="Gradient end" value={bg2} onChange={setBg2} />
                : <ColorControl label="Text color" value={fg} onChange={setFg} />
              }
            </div>
            {useGradient && <ColorControl label="Text color" value={fg} onChange={setFg} />}

            <div>
              <label className="text-xs text-muted uppercase tracking-wide flex justify-between">
                <span>Border radius</span><span>{radius}px</span>
              </label>
              <input type="range" min={0} max={30} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full mt-2 accent-sky-500" />
            </div>
            <div>
              <label className="text-xs text-muted uppercase tracking-wide">Size</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["small", "medium", "large"] as const).map((s) => (
                  <button key={s} onClick={() => setSize(s)} className="px-3 py-2 rounded-lg text-sm font-medium capitalize border"
                    style={{ borderColor: size === s ? "var(--primary)" : "var(--border)", background: size === s ? "rgba(2,132,199,.08)" : "#fff", color: size === s ? "var(--primary)" : "var(--ink)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(2,132,199,0.06), rgba(56,189,248,0.06))", border: "1px solid rgba(2,132,199,0.15)" }}>
              <Toggle label='Show "Powered by Easibie"' checked={showBranding} onChange={setShowBranding} hint="Controls the viewer and store button badge." />
            </div>

            {/* Try-On Page customization */}
            <div className="p-4 rounded-xl space-y-4" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.05), rgba(56,189,248,0.05))", border: "1px solid rgba(124,58,237,0.18)" }}>
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-ink flex items-center gap-2">Try-On Page Customization</div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <ColorControl label="Page background" value={pageBg} onChange={setPageBg} />
                <ColorControl label="Font color" value={fontColor} onChange={setFontColor} />
                <ColorControl label="Accent" value={accentColor} onChange={setAccentColor} />
                <ColorControl label="Overlay UI" value={overlayColor} onChange={setOverlayColor} allowAlpha />
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Font family</label>
                <select className="input-base mt-1" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                  {FONT_OPTIONS.map((font) => <option key={font} value={font}>{font}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wide flex justify-between"><span>Try-On button radius</span><span>{arButtonRadius}px</span></label>
                <input type="range" min={0} max={32} value={arButtonRadius} onChange={(e) => setArButtonRadius(Number(e.target.value))} className="w-full mt-2 accent-sky-500" />
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Custom button text</label>
                <input className="input-base mt-1" value={customButtonText} onChange={(e) => setCustomButtonText(e.target.value)} maxLength={40} placeholder="View in Your Space" />
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Default camera</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["back", "front"] as const).map((c) => (
                    <button key={c} onClick={() => setDefaultCamera(c)} className="px-3 py-2 rounded-lg text-sm font-medium capitalize border"
                      style={{ borderColor: defaultCamera === c ? "var(--primary)" : "var(--border)", background: defaultCamera === c ? "rgba(2,132,199,.08)" : "#fff", color: defaultCamera === c ? "var(--primary)" : "var(--ink)" }}>
                      {c} camera
                    </button>
                  ))}
                </div>
              </div>
              <Toggle label="Try-On button shadow" checked={arButtonShadow} onChange={setArButtonShadow} />
              <Toggle label="Show product name on Try-On page" checked={showProductName} onChange={setShowProductName} />
            </div>
          </div>

          <div className="mt-6">
            <div className="text-[11px] uppercase tracking-wider text-muted mb-3 text-center">Live Try-On preview</div>
            <ArLivePreview
              productImage={preview}
              productName={name || "Your product"}
              buttonLabel={label || "View Try-On"}
              buttonBg={btnBg}
              buttonFg={fg}
              buttonRadius={radius}
              pageBg={pageBg}
              fontColor={fontColor}
              accent={accentColor}
              overlay={overlayColor}
              arButtonRadius={arButtonRadius}
              arButtonText={customButtonText}
              showBranding={showBranding}
              showProductName={showProductName}
              mode={arMode === "furniture" ? "furniture" : arMode === "eyewear" ? "makeup" : "fashion"}
              fontFamily={fontFamily}
            />
          </div>


          <button onClick={upload} disabled={(!file && !glbFile) || busy || !!createdId} className="btn-primary w-full mt-6">
            {busy ? step || "Working..." : createdId ? "Created" : "Create Try-On Product"}
          </button>

          {(busy || createdId || logs.length > 0) && (
            <div className="mt-5 grid grid-cols-1 gap-3">
              <UploadTimeline steps={timeline} />
              <UploadDiagnostics items={logs} />
            </div>
          )}
        </div>
      </div>

      {createdId && (
        <div className="mt-6 bg-card rounded-2xl p-6 glow-card">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h4 className="text-ink">3. Calibrate & Add to your store</h4>
              <p className="text-sm">Fine-tune anchors in the Calibration Studio or paste this snippet into your storefront.</p>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/dashboard/products/$id/calibrate" params={{ id: createdId }} className="btn-primary text-sm">
                Open Calibration & 3D Editor →
              </Link>
              <Link to="/dashboard/products" className="btn-ghost">Go to products →</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            <CodeBlock title="Any website" code={htmlSnippet} onCopy={() => copy(htmlSnippet, "html")} copied={copied === "html"} />
            <CodeBlock title="Store platform template" code={liquidSnippet} onCopy={() => copy(liquidSnippet, "liquid")} copied={copied === "liquid"} />
          </div>

          <button onClick={() => navigate({ to: "/dashboard/upload", reloadDocument: true })} className="btn-ghost mt-5">+ Create another product</button>
        </div>
      )}
    </DashboardShell>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs text-muted uppercase tracking-wide">{label}</label>
      <div className="mt-1 flex items-center gap-2 border rounded-xl px-2 py-1.5" style={{ borderColor: "var(--border)", background: "#fff" }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-9 h-9 rounded cursor-pointer bg-transparent border-0" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="flex-1 outline-none text-sm font-mono bg-transparent text-ink" />
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 min-h-11">
      <div className="min-w-0">
        <div className="text-sm text-ink leading-snug">{label}</div>
        {hint && <div className="text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{hint}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-[3px] transition-colors duration-200"
        style={{ background: checked ? "var(--primary)" : "#e2e8f0", borderColor: checked ? "var(--primary)" : "#cbd5e1" }}
      >
        <span
          className="block h-6 w-6 rounded-full bg-white transition-transform duration-200"
          style={{ transform: checked ? "translateX(24px)" : "translateX(0px)", boxShadow: "0 2px 6px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.06)" }}
        />
      </button>
    </div>
  );
}

function UploadTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <div className="rounded-2xl p-4 bg-soft" style={{ border: "1px solid var(--border)" }}>
      <div className="text-[11px] uppercase tracking-wider font-semibold text-muted">Build progress</div>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {steps.map((step) => (
          <div key={step.label} className="flex items-start gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
            <span className="mt-0.5 w-2.5 h-2.5 rounded-full shrink-0" style={{ background: step.status === "done" ? "#10B981" : step.status === "active" ? "#38BDF8" : step.status === "error" ? "#EF4444" : "#CBD5E1" }} />
            <span><span className="font-semibold text-ink">{step.label}</span>{step.at ? ` · ${step.at}` : ""}{step.error ? <span className="block text-red-600 mt-0.5">{step.error}</span> : null}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function UploadDiagnostics({ items }: { items: UploadLog[] }) {
  return (
    <div className="rounded-2xl p-4 bg-soft" style={{ border: "1px solid var(--border)" }}>
      <div className="text-[11px] uppercase tracking-wider font-semibold text-muted">Diagnostics</div>
      <div className="mt-3 space-y-2 text-xs" style={{ color: "var(--ink-soft)" }}>
        {items.length ? items.map((item, i) => (
          <div key={`${item.at}-${item.label}-${i}`} className="flex justify-between gap-3">
            <span><span className="font-semibold text-ink">{item.label}</span> · {item.value}</span>
            <span className="shrink-0 opacity-70">{item.at}</span>
          </div>
        )) : <div>No diagnostics yet.</div>}
      </div>
    </div>
  );
}

function CodeBlock({ title, code, onCopy, copied }: { title: string; code: string; onCopy: () => void; copied: boolean }) {
  return (
    <div className="rounded-2xl border bg-[#0B1220] text-white/90 overflow-hidden" style={{ borderColor: "var(--border)" }}>
      <div className="px-4 py-2.5 flex items-center justify-between text-xs uppercase tracking-wider text-white/60 border-b border-white/10">
        <span>{title}</span>
        <button onClick={onCopy} className="inline-flex items-center gap-1 text-white hover:text-sky-300">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="px-4 py-4 text-[12.5px] leading-relaxed overflow-x-auto font-mono whitespace-pre-wrap break-all">{code}</pre>
    </div>
  );
}
