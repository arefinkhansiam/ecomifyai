import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { generateAiHeroFromImage } from "@/lib/scan-ai.functions";
import { createProcessingJob, registerAssetVersion, saveCalibration } from "@/lib/ar-pipeline.functions";
import type { ProcessedImagePipelineOutput } from "@/lib/ar/image-processor";
import { suggestInitialCalibration } from "@/lib/ar/auto-pipeline";
import { validateSafeProductUrl } from "@/lib/commerce/upsell";
import {
  CLOTHING_TYPE_SPECS,
  detectClothingTypeFromFilename,
  toSmartSizeChart,
  validateSizeChart,
  type ClothingProductType,
  type RichSizeChart,
} from "@/lib/commerce/clothing-sizing";
import { createEmptyRichChart } from "@/components/dashboard/SizeChartBuilder";
import {
  loadMerchantSizeCharts,
  type SavedSizeChart,
} from "@/lib/commerce/size-chart-parser";
import type { FeatureVisibilityConfig } from "@/components/tryon/MobileCustomerTryOn";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import type { ArCategory, ArSubtype, ClothingAnchorsNorm } from "@/lib/ar/types";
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
  Smartphone,
  Monitor,
  ExternalLink,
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
  clothing: {
    label: "Fashion & Clothing",
    desc: "T-shirts, shirts, hoodies, dresses & trousers",
    Icon: Shirt,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload a clean garment photo for AI Photo Try-On",
  },
  eyewear: {
    label: "Eyewear",
    desc: "Optical glasses & sunglasses",
    Icon: Glasses,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload front-facing eyewear photo for AI Photo Try-On",
  },
  jewellery: {
    label: "Jewellery",
    desc: "Rings, watches, bracelets, earrings & necklaces",
    Icon: Gem,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload clean jewellery photo for AI Photo Try-On",
  },
  furniture: {
    label: "Furniture",
    desc: "AI Room Placement & interior styling",
    Icon: Sofa,
    accept: "image/jpeg,image/png,image/webp",
    hint: "Upload furniture reference photo for AI Room Placement",
  },
};

const CLOTHING_SUBCATEGORIES = [
  { label: "T-shirts", subtype: "top" as ArSubtype, type: "tshirt" as ClothingProductType },
  { label: "Shirts", subtype: "top" as ArSubtype, type: "tshirt" as ClothingProductType },
  { label: "Hoodies", subtype: "top" as ArSubtype, type: "hoodie" as ClothingProductType },
  { label: "Sweaters", subtype: "top" as ArSubtype, type: "hoodie" as ClothingProductType },
  { label: "Jackets", subtype: "top" as ArSubtype, type: "jacket" as ClothingProductType },
  { label: "Jeans", subtype: "bottom" as ArSubtype, type: "jeans" as ClothingProductType },
  { label: "Trousers", subtype: "bottom" as ArSubtype, type: "jeans" as ClothingProductType },
  { label: "Shorts", subtype: "bottom" as ArSubtype, type: "shorts" as ClothingProductType },
  { label: "Dresses", subtype: "dress" as ArSubtype, type: "dress" as ClothingProductType },
  { label: "Skirts", subtype: "bottom" as ArSubtype, type: "skirt" as ClothingProductType },
  { label: "Other", subtype: "top" as ArSubtype, type: "custom" as ClothingProductType },
] as const;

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
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [cutoutPreview, setCutoutPreview] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [previewCutoutMode, setPreviewCutoutMode] = useState<boolean>(true);
  const [destinationUrl, setDestinationUrl] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [showVisibilityPanel, setShowVisibilityPanel] = useState(false);
  const [featureVisibility, setFeatureVisibility] = useState<Required<FeatureVisibilityConfig>>({
    smartSize: true,
    sizeGuard: true,
    completeYourLook: true,
    reviews: true,
    shareCard: true,
    aiPhotoTryOn: true,
    liveCameraTryOn: true,
    beforeAfter: true,
    cart: true,
  });
  const [productPrice, setProductPrice] = useState("");
  const [productBrand, setProductBrand] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [isDraftStatus, setIsDraftStatus] = useState(false);
  const [enableSizeGuard, setEnableSizeGuard] = useState(true);
  const [richChart, setRichChart] = useState<RichSizeChart>(() => createEmptyRichChart("tshirt"));
  const [selectedChartId, setSelectedChartId] = useState<string>("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [savedCharts, setSavedCharts] = useState<SavedSizeChart[]>([]);
  const [aiTypeSuggestion, setAiTypeSuggestion] = useState<{
    productType: ClothingProductType;
    label: string;
  } | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"create" | "test">("create");
  const [existingProducts, setExistingProducts] = useState<any[]>([]);
  const [testProductId, setTestProductId] = useState("");
  const [testImageUrl, setTestImageUrl] = useState<string | null>(null);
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
  const [newColor, setNewColor] = useState("#155EEF");

  const [label, setLabel] = useState("View Try-On");
  const [useGradient, setUseGradient] = useState(false);
  const [bg, setBg] = useState("#155EEF");
  const [bg2, setBg2] = useState("#1D4ED8");
  const [fg, setFg] = useState("#FFFFFF");
  const [radius, setRadius] = useState(14);
  const [size, setSize] = useState<Size>("medium");
  const [showBranding, setShowBranding] = useState(true);

  // Try-On Page customization (paid)
  const [pageBg, setPageBg] = useState("#000000");
  const [fontColor, setFontColor] = useState("#FFFFFF");
  const [accentColor, setAccentColor] = useState("#155EEF");
  const [overlayColor, setOverlayColor] = useState("rgba(255,255,255,0.14)");
  const [arButtonRadius, setArButtonRadius] = useState(14);
  const [arButtonShadow, setArButtonShadow] = useState(true);
  const [customButtonText, setCustomButtonText] = useState("View in Your Space");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [defaultCamera, setDefaultCamera] = useState<"front" | "back">("back");
  const [showProductName, setShowProductName] = useState(true);
  const [headerTitle, setHeaderTitle] = useState("");
  const [headerSubtitle, setHeaderSubtitle] = useState("");
  const [arBadge, setArBadge] = useState("");

  // Internal default 2D transform values for automatic Live Camera alignment
  const offsetX = 0;
  const offsetY = 0;
  const scale2d = 1;
  const rotationDeg = 0;
  const overlayOpacity = 1;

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
    supabase
      .from("ar_products")
      .select("id, product_name, ar_mode, ar_subtype, original_image_url, processed_image_url, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const list = data ?? [];
        setExistingProducts(list);
        if (list.length > 0 && !testProductId) setTestProductId(list[0].id);
        setSavedCharts(loadMerchantSizeCharts(user.id, list));
      });
  }, [user]);

  const selectedTestProduct = existingProducts.find((p) => p.id === testProductId) ?? null;

  useEffect(() => {
    if (!selectedTestProduct) {
      setTestImageUrl(null);
      return;
    }
    const imgPath = selectedTestProduct.processed_image_url || selectedTestProduct.original_image_url;
    if (!imgPath) {
      setTestImageUrl(null);
      return;
    }
    if (/^https?:\/\//i.test(imgPath)) {
      setTestImageUrl(imgPath);
    } else {
      supabase.storage
        .from("product-images")
        .createSignedUrl(imgPath, 3600)
        .then(({ data }) => setTestImageUrl(data?.signedUrl ?? null));
    }
  }, [selectedTestProduct]);

  const onFile = async (f: File | null) => {
    if (!f) return;
    const okType = ["image/jpeg", "image/png", "image/webp"].includes(f.type);
    if (!okType) { toast.error("Use JPG, PNG or WebP for the product photo"); return; }
    if (f.size > 15 * 1024 * 1024) { toast.error("Max 15MB for product photo"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    if (!name) setName(f.name.replace(/\.[^.]+$/, ""));
    const typeDetect = detectClothingTypeFromFilename(f.name);
    if (typeDetect.confidence !== "low") {
      setAiTypeSuggestion({
        productType: typeDetect.productType,
        label: typeDetect.suggestedLabel,
      });
    } else {
      setAiTypeSuggestion(null);
    }

    setAnalyzingImage(true);
    try {
      const { runClientAutoAssetPipeline } = await import("@/lib/ar/image-processor");
      const out = await runClientAutoAssetPipeline(
        f,
        modeLocked ? arMode : undefined,
        modeLocked ? subtype : undefined,
        false,
      );
      if (!out.validation.valid) {
        const err = out.validation.checks.find((c) => !c.passed && c.severity === "error");
        toast.error(err?.detail || "Product photo failed quality validation.");
        setAutoPipeline(out);
      if (out.processedFile) {
        setCutoutPreview(URL.createObjectURL(out.processedFile));
      } else {
        setCutoutPreview(null);
      }
        return;
      }
      setAutoPipeline(out);
      if (out.processedFile) {
        setCutoutPreview(URL.createObjectURL(out.processedFile));
      } else {
        setCutoutPreview(null);
      }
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

  const addColor = () => {
    if (colors.includes(newColor)) return;
    setColors([...colors, newColor]);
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

  const upload = async () => {
    const cleanImageUrl = validateSafeProductUrl(imageUrlInput);
    if ((!file && !cleanImageUrl) || !user) {
      toast.error("Upload a product image or enter a valid Product Image URL.");
      return;
    }
    if (destinationUrl.trim() && !validateSafeProductUrl(destinationUrl)) {
      toast.error("Enter a valid https:// or http:// destination product URL.");
      return;
    }
    const effectiveChart: RichSizeChart =
      selectedChartId && selectedSizes.length > 0
        ? {
            ...richChart,
            rows: richChart.rows.map((r) => ({
              ...r,
              available: selectedSizes.includes(r.size),
            })),
          }
        : richChart;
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
          setStep("Uploading transparent 2D overlay...");
          processedPath = `${user.id}/${crypto.randomUUID()}-overlay.png`;
          const { error: cutErr } = await supabase.storage.from("product-images").upload(processedPath, autoPipeline.processedFile, {
            contentType: "image/png",
          });
          if (cutErr) {
            log("Overlay", "Fell back to original image");
            processedPath = path;
          } else {
            log("2D Overlay", `Transparent PNG uploaded (${Math.round((autoPipeline.removedRatio || 0) * 100)}% BG removed)`);
          }
        } else {
          processedPath = path;
        }
      } else if (cleanImageUrl) {
        path = cleanImageUrl;
        processedPath = cleanImageUrl;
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

      const hasTransparent2dReady =
        (arMode === "eyewear" || arMode === "jewellery" || arMode === "clothing") &&
        !!processedPath &&
        (autoPipeline?.backgroundRemoved || autoPipeline?.analysis.hasExistingTransparency);

      setStep("Saving product...");
      markStep("Scanning", hasTransparent2dReady || arMode === "furniture" ? "done" : "active");
      const insertPayload = {
        user_id: user.id,
        product_name: name || "Untitled Product",
        original_image_url: path,
        processed_image_url: processedPath ?? path,
        ar_mode: arMode,
        ar_category: arMode,
        ar_subtype: subtype ?? null,
        status: isDraftStatus
          ? "draft"
          : hasTransparent2dReady || arMode === "furniture" || !path
            ? "ready"
            : "processing",
        processing_step: hasTransparent2dReady || arMode === "furniture" ? "complete" : "image_uploaded",
        processing_progress: hasTransparent2dReady || arMode === "furniture" ? 100 : 25,
        file_size_bytes: file?.size ?? 0,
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
          header_title: headerTitle.trim() || undefined,
          header_subtitle: headerSubtitle.trim() || undefined,
          ar_badge: arBadge.trim() || undefined,
          featureVisibility,
          ar_meta: {
            category: arMode,
            subtype,
            live_enabled: arMode === "furniture" ? false : liveEnabled,
            ai_enabled: aiEnabled,
            dimensionsCm: Object.keys(dimensionsPayload).length ? dimensionsPayload : undefined,
            clothingAnchors: arMode === "clothing" ? clothingAnchors : undefined,
            transform: {
              position: [offsetX, offsetY, 0],
              rotation: [0, 0, rotationDeg],
              scale: [scale2d, scale2d, scale2d],
            },
            category_params: {
              horizontalOffset: offsetX,
              verticalOffset: offsetY,
              scaleMultiplier: scale2d,
              rotationDeg,
              opacity: overlayOpacity,
              clothingAnchors: arMode === "clothing" ? clothingAnchors : undefined,
            },
          },
          commerce: {
            destinationUrl: validateSafeProductUrl(destinationUrl) || null,
            whatsappUrl: whatsappUrl.trim() || null,
            price: productPrice.trim() || null,
            brand: productBrand.trim() || null,
            description: productDescription.trim() || null,
            smartSizeEnabled: Boolean(selectedChartId),
            sizeGuardEnabled: enableSizeGuard && Boolean(selectedChartId),
            sizeChartId: selectedChartId || null,
            sizeChartName: savedCharts.find((c) => c.id === selectedChartId)?.name || null,
            richSizeChart: selectedChartId ? effectiveChart : null,
            sizeChart: selectedChartId ? toSmartSizeChart(effectiveChart) : null,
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
            assetType: "processed_png",
            storagePath: (processedPath || path) as string,
            fileSizeBytes: (useTransparentCutout ? autoPipeline?.processedFile?.size : undefined) ?? file?.size ?? 0,
            validationResult: (autoPipeline?.validation as unknown as Record<string, unknown>) ?? {
              valid: true,
              score: 85,
              checks: [],
            },
            qualityScore: autoPipeline?.validation.score ?? 85,
            publishImmediately: hasTransparent2dReady || arMode === "furniture",
          },
        });
        const activeSuggestion = autoPipeline
          ? suggestInitialCalibration({
              category: arMode,
              subtype,
              foregroundBox: autoPipeline.analysis.foregroundBox,
              hasGlb: false,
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
              publish: hasTransparent2dReady || arMode === "furniture",
            },
          });
        }
        await createJob({
          data: {
            productId: created.id,
            category: arMode,
            jobType: "asset_preparation",
            inputMeta: {
              subtype,
              hasPhoto: !!path,
              backgroundRemoved: !!autoPipeline?.backgroundRemoved,
            },
          },
        });
      } catch (pipeErr) {
        console.warn("[upload] pipeline metadata hook warning:", pipeErr);
      }

      if (path && !hasTransparent2dReady && arMode !== "furniture") {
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
  const btnBg = bg;

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key); setTimeout(() => setCopied(null), 1500);
    toast.success("Copied to clipboard");
  };

  return (
    <DashboardShell title="New Try-On">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-[#09090B] m-0">New Try-On</h1>
        </div>
        <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-white p-1">
          <button
            type="button"
            onClick={() => setWorkspaceTab("create")}
            className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition ${
              workspaceTab === "create"
                ? "bg-[#EEF4FF] text-[#155EEF]"
                : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            Create Clothing Product
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceTab("test")}
            className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition ${
              workspaceTab === "test"
                ? "bg-[#EEF4FF] text-[#155EEF]"
                : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            Test AI Try-On
          </button>
        </div>
      </div>

      {workspaceTab === "test" ? (
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="border-b border-[#E4E4E7] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA]">
            <div className="text-[13.5px] font-semibold text-[#09090B]">
              AI Try-On Tester
            </div>
            <select
              value={testProductId}
              onChange={(e) => setTestProductId(e.target.value)}
              className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px] text-[#09090B]"
            >
              {existingProducts.length === 0 && <option value="">No products yet</option>}
              {existingProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-h-[540px]">
            {selectedTestProduct && testImageUrl ? (
              <CustomerTryOnRuntime
                productId={selectedTestProduct.id}
                productName={selectedTestProduct.product_name}
                arMode={selectedTestProduct.ar_customization?.ar_meta?.category || selectedTestProduct.ar_mode}
                arSubtype={selectedTestProduct.ar_subtype}
                imageUrl={testImageUrl}
                overlayUrl={testImageUrl}
                liveEnabled={false}
                aiEnabled={selectedTestProduct.ar_customization?.ar_meta?.ai_enabled !== false}
                calibration={null}
              />
            ) : (
              <div className="h-[420px] flex flex-col items-center justify-center p-6 text-center bg-[#FAFAFA]">
                <p className="text-[13px] text-[#52525B] m-0">
                  {selectedTestProduct
                    ? `No image uploaded for "${selectedTestProduct.product_name}" yet.`
                    : "Create your first clothing product to test AI Photo Try-On."}
                </p>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab("create")}
                  className="mt-3 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white"
                >
                  Create Clothing Product
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
      <>
      <div className="w-full grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        {/* LEFT COLUMN: Category + Product Details */}
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-6">
          {/* STEP 1 — TRY-ON CATEGORY & SUBCATEGORY */}
          <div className="space-y-4">
            <div>
              <h4 className="text-[15px] font-semibold text-[#09090B] m-0">1. Try-On Category</h4>
              <p className="text-xs text-[#71717A] mt-1 mb-3">
                Select a main category, then pick its subcategory.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["clothing", "eyewear", "jewellery", "furniture"] as ArCategory[]).map((catKey) => {
                  const info = MODE_INFO[catKey];
                  const Icon = info.Icon;
                  const active = arMode === catKey;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => {
                        setArMode(catKey);
                        const firstSub = SUBTYPE_OPTIONS[catKey]?.[0]?.value;
                        if (firstSub) setSubtype(firstSub);
                      }}
                      className={`rounded-xl border p-3 text-left transition-all flex items-center gap-2.5 ${
                        active
                          ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                          : "border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="text-[12.5px] font-semibold truncate">{info.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SUBCATEGORY UNDER SELECTED CATEGORY */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                {MODE_INFO[arMode].label} Subcategory
              </div>
              <div className="flex flex-wrap gap-2">
                {arMode === "clothing"
                  ? CLOTHING_SUBCATEGORIES.map((cat) => {
                      const active = richChart.productType === cat.type && subtype === cat.subtype;
                      return (
                        <button
                          key={cat.label}
                          type="button"
                          onClick={() => {
                            setSubtype(cat.subtype);
                            setRichChart((prev) => ({ ...prev, productType: cat.type }));
                          }}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium border transition-colors ${
                            active
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5]"
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })
                  : SUBTYPE_OPTIONS[arMode].map((sub) => {
                      const active = subtype === sub.value;
                      return (
                        <button
                          key={sub.value}
                          type="button"
                          onClick={() => setSubtype(sub.value)}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium border transition-colors ${
                            active
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5]"
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
              </div>
            </div>
          </div>

          {/* STEP 2 — PRODUCT INFORMATION */}
          <div className="pt-5 border-t border-[#E4E4E7] space-y-4">
            <h4 className="text-[15px] font-semibold text-[#09090B] m-0">2. Product Information</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Product Name</label>
                <input className="input-base mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tailored Linen Overshirt" />
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Brand (optional)</label>
                <input className="input-base mt-1" value={productBrand} onChange={(e) => setProductBrand(e.target.value)} placeholder="Easibie Studio" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted uppercase tracking-wide">Price (optional)</label>
                <input className="input-base mt-1" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} placeholder="$89.00" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-muted uppercase tracking-wide">Product Link (optional)</label>
                <input
                  className="input-base mt-1"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  placeholder="https://yourstore.com/products/... or https://wa.me/..."
                />
                <p className="mt-1 text-[11px] text-[#71717A] m-0">
                  Enter the destination where customers can view or order this product.
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted uppercase tracking-wide">Description (optional)</label>
              <textarea
                rows={3}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Breathable organic linen overshirt with relaxed shoulders."
                className="input-base mt-1"
              />
            </div>

            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2">
              <Toggle label="Save as Draft (hide from storefront)" checked={isDraftStatus} onChange={setIsDraftStatus} hint="Keep product private until ready." />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Product Image + Colors + Sizes + Save */}
        <div className="space-y-5">
          {/* Product Image Upload or URL */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-3">
            <h4 className="text-[15px] font-semibold text-[#09090B] m-0">Product Image</h4>
            <label className="block">
              <div
                className="border-2 border-dashed border-[#E4E4E7] rounded-2xl p-6 text-center cursor-pointer transition-colors hover:border-[#155EEF] bg-[#FAFAFA]"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0] ?? null); }}
              >
                {analyzingImage ? (
                  <div className="py-6 text-sm text-slate-600">Analyzing image &amp; preparing AR cutout…</div>
                ) : (useTransparentCutout && autoPipeline?.processedPreviewUrl) || preview || validateSafeProductUrl(imageUrlInput) ? (
                  <img
                    src={
                      useTransparentCutout && autoPipeline?.processedPreviewUrl
                        ? autoPipeline.processedPreviewUrl
                        : preview || validateSafeProductUrl(imageUrlInput)!
                    }
                    alt="Product preview"
                    className="max-h-52 mx-auto object-contain rounded-lg bg-[#F8FAFC]"
                  />
                ) : (
                  <>
                    <UploadCloud size={32} className="mx-auto text-[#155EEF]" />
                    <div className="mt-2 font-semibold text-sm text-[#09090B]">Click or drop a product photo here</div>
                    <p className="text-xs text-[#71717A] mt-1 m-0">JPG, PNG, or WebP up to 10 MB</p>
                  </>
                )}
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
              </div>
            </label>

            <div>
              <label className="text-xs text-muted uppercase tracking-wide">Or Product Image URL</label>
              <input
                className="input-base mt-1"
                type="url"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  if (e.target.value.trim()) setFile(null);
                }}
                placeholder="https://cdn.yourstore.com/product.png"
              />
            </div>
          </div>

          {/* STEP 3 & 4 — COLORS, SIZES & SAVE */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-5">
            {/* STEP 3 — AVAILABLE COLORS */}
            <div className="space-y-2.5">
              <h4 className="text-[15px] font-semibold text-[#09090B] m-0">3. Available Colors</h4>
              <div className="flex flex-wrap items-center gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColors((prev) => prev.filter((x) => x !== c))}
                    title={`Remove ${c}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-mono text-[#09090B]"
                  >
                    <span className="w-3 h-3 rounded-full border border-black/10" style={{ background: c }} />
                    {c} ×
                  </button>
                ))}
                <div className="inline-flex items-center gap-1.5">
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    aria-label="Pick product color"
                    className="w-8 h-8 rounded border border-[#E4E4E7] bg-white cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={addColor}
                    className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                  >
                    + Add color
                  </button>
                </div>
              </div>
            </div>

            {/* STEP 4 — AVAILABLE SIZES (Select Existing Size Chart Only) */}
            <div className="pt-5 border-t border-[#E4E4E7] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-[15px] font-semibold text-[#09090B] m-0">4. Available Sizes</h4>
                  <p className="text-xs text-[#71717A] mt-0.5 m-0">
                    Select an existing size chart from Commerce &amp; Sizing.
                  </p>
                </div>
                <Link
                  to="/dashboard/commerce"
                  className="text-[12px] font-semibold text-[#155EEF] hover:underline"
                >
                  Manage in Commerce &amp; Sizing →
                </Link>
              </div>

              {savedCharts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] p-4 text-[12.5px] text-[#52525B] flex flex-wrap items-center justify-between gap-2">
                  <span>No saved size charts yet. Create one in Commerce &amp; Sizing.</span>
                  <Link
                    to="/dashboard/commerce"
                    className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1149C7]"
                  >
                    Go to Commerce &amp; Sizing
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted uppercase tracking-wide">Select Existing Size Chart</label>
                    <select
                      value={selectedChartId}
                      onChange={(e) => {
                        const cid = e.target.value;
                        setSelectedChartId(cid);
                        const found = savedCharts.find((sc) => sc.id === cid);
                        if (found) {
                          setRichChart(found.chart);
                          setSelectedSizes(found.chart.rows.map((r) => r.size).filter(Boolean));
                        } else {
                          setSelectedSizes([]);
                        }
                      }}
                      className="input-base mt-1"
                    >
                      <option value="">No size chart selected</option>
                      {savedCharts.map((sc) => (
                        <option key={sc.id} value={sc.id}>
                          {sc.name} ({sc.chart.rows.map((r) => r.size).join(", ")})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedChartId && (
                    <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 space-y-2.5">
                      <div className="text-[12px] font-semibold text-[#09090B]">
                        Select Available Sizes for this Product
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {richChart.rows.map((r) => {
                          const active = selectedSizes.includes(r.size);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() =>
                                setSelectedSizes((prev) =>
                                  prev.includes(r.size) ? prev.filter((s) => s !== r.size) : [...prev, r.size],
                                )
                              }
                              className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold border transition-colors ${
                                active
                                  ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                                  : "border-[#E4E4E7] bg-white text-[#71717A]"
                              }`}
                            >
                              {r.size}
                            </button>
                          );
                        })}
                      </div>
                      <Toggle
                        label="Enable Smart Size & Size Guard"
                        checked={enableSizeGuard}
                        onChange={setEnableSizeGuard}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={upload}
              disabled={(!file && !validateSafeProductUrl(imageUrlInput)) || busy || !!createdId}
              className="btn-primary w-full"
            >
              {busy ? step || "Working..." : createdId ? "Product Saved" : "Save Product"}
            </button>

            {(busy || createdId || logs.length > 0) && (
              <div className="mt-4 grid grid-cols-1 gap-3">
                <UploadTimeline steps={timeline} />
                <UploadDiagnostics items={logs} />
              </div>
            )}
          </div>
        </div>
      </div>

      {createdId && (
        <div className="w-full mt-6 rounded-2xl border border-[#E4E4E7] bg-white p-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h4 className="text-ink">Product Created &amp; Ready</h4>
              <p className="text-sm">Open your customer Try-On page, customize in Storefront, or embed on your site.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/ar/view/${createdId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm inline-flex items-center gap-1.5"
              >
                Open Live Try-On <ExternalLink size={14} />
              </a>
              <Link to="/dashboard/storefront" className="btn-ghost text-sm">
                Customize in Storefront →
              </Link>
              <Link to="/dashboard/products" className="btn-ghost text-sm">Products</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            <CodeBlock title="Any website" code={htmlSnippet} onCopy={() => copy(htmlSnippet, "html")} copied={copied === "html"} />
            <CodeBlock title="Store platform template" code={liquidSnippet} onCopy={() => copy(liquidSnippet, "liquid")} copied={copied === "liquid"} />
          </div>

          <button onClick={() => navigate({ to: "/dashboard/upload", reloadDocument: true })} className="btn-ghost mt-5">+ Create another product</button>
        </div>
      )}
      </>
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
