import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Star,
  Plus,
  Minus,
  Check,
  X,
  ExternalLink,
  MessageCircle,
  Trash2,
} from "lucide-react";
import { BeforeAfterCompare } from "./BeforeAfterCompare";
import { ShareCardModal } from "./ShareCardModal";
import { CustomerCommercePanel } from "./CustomerCommercePanel";
import type { ProductSizeChart } from "@/lib/commerce/smart-size";
import { validateSafeProductUrl } from "@/lib/commerce/upsell";
import { getShopperTryOnErrorMessage } from "@/lib/credits";

interface RecommendedProduct {
  id: string;
  product_name: string;
  image_url: string | null;
  price?: string | null;
  brand?: string | null;
  destination_url?: string | null;
}

interface ApprovedReview {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  tryon_photo_url?: string | null;
}

interface CartItem {
  id: string;
  name: string;
  brand: string | null;
  price: string | null;
  size: string | null;
  quantity: number;
  imageUrl: string | null;
  destinationUrl: string | null;
  whatsappUrl: string | null;
}

export interface FeatureVisibilityConfig {
  smartSize?: boolean;
  sizeGuard?: boolean;
  completeYourLook?: boolean;
  reviews?: boolean;
  shareCard?: boolean;
  aiPhotoTryOn?: boolean;
  liveCameraTryOn?: boolean;
  beforeAfter?: boolean;
  cart?: boolean;
}

export interface MobileCustomerTryOnProps {
  productId: string;
  merchantId: string;
  productName: string;
  brandName?: string | null;
  category: string;
  subtype?: string | null;
  imageUrl: string | null;
  price?: string | null;
  destinationUrl?: string | null;
  whatsappUrl?: string | null;
  sizeChart?: ProductSizeChart | null;
  sizeGuardEnabled?: boolean;
  storeName?: string | null;
  storeLogoUrl?: string | null;
  isPaidMerchant?: boolean;
  accentColor?: string;
  fontFamily?: string;
  showBranding?: boolean;
  defaultCam?: "front" | "back";
  featureVisibility?: FeatureVisibilityConfig;
  enabledCompareModes?: Array<"slider" | "side_by_side" | "toggle">;
  previewMode?: boolean;
  forceMobileLayout?: boolean;
  sessionId: string;
}

function buildWhatsAppHref(baseUrl: string, item: CartItem, fallbackPageUrl: string): string | null {
  const safe = validateSafeProductUrl(baseUrl);
  if (!safe) return null;
  const text = `Hello, I want to order ${item.name}. Product: ${item.destinationUrl || fallbackPageUrl}. Selected size: ${item.size || "Standard"}.`;
  try {
    const u = new URL(safe);
    if (u.hostname.includes("wa.me") || u.hostname.includes("whatsapp.com")) {
      u.searchParams.set("text", text);
      return u.toString();
    }
  } catch {}
  return null;
}

export function MobileCustomerTryOn({
  productId,
  merchantId,
  productName,
  brandName,
  category,
  subtype,
  imageUrl,
  price,
  destinationUrl,
  whatsappUrl,
  sizeChart,
  sizeGuardEnabled = true,
  storeName = "Easibie",
  storeLogoUrl = "/easibie-icon.svg",
  isPaidMerchant = false,
  accentColor = "#155EEF",
  fontFamily,
  showBranding = true,
  defaultCam = "front",
  featureVisibility = {},
  enabledCompareModes,
  previewMode = false,
  forceMobileLayout = false,
  sessionId,
}: MobileCustomerTryOnProps) {
  const primaryColor = isPaidMerchant && accentColor ? accentColor : "#155EEF";
  const safeDestUrl = validateSafeProductUrl(destinationUrl);
  const safeWaUrl = validateSafeProductUrl(whatsappUrl);

  const vis = {
    smartSize: featureVisibility.smartSize !== false,
    sizeGuard: featureVisibility.sizeGuard !== false && sizeGuardEnabled,
    completeYourLook: featureVisibility.completeYourLook !== false,
    reviews: featureVisibility.reviews !== false,
    shareCard: featureVisibility.shareCard !== false,
    aiPhotoTryOn: featureVisibility.aiPhotoTryOn !== false,
    liveCameraTryOn: false,
    beforeAfter: featureVisibility.beforeAfter !== false,
    cart: featureVisibility.cart !== false,
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lookSectionRef = useRef<HTMLDivElement | null>(null);

  const [modeTab, setModeTab] = useState<"live" | "upload">(
    vis.liveCameraTryOn ? "live" : "upload",
  );
  const [facing, setFacing] = useState<"user" | "environment">(
    defaultCam === "back" ? "environment" : "user",
  );
  const [camStatus, setCamStatus] = useState<"requesting" | "live" | "denied" | "unsupported">(
    "requesting",
  );
  const [camError, setCamError] = useState<string | null>(null);

  // AI Photo Try-On state
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [originalPhotoUrl, setOriginalPhotoUrl] = useState<string | null>(null);
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Drawers & Modals
  const [commerceOpen, setCommerceOpen] = useState(false);
  const [commerceTab, setCommerceTab] = useState<"size" | "mix_match" | "reviews">("size");
  const [shareCardOpen, setShareCardOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [sizePromptOpen, setSizePromptOpen] = useState(false);

  // Product / Commerce state (merchant-isolated cart key)
  const cartKey = `easibie_cart_${merchantId}`;
  const availableSizes = (sizeChart?.rows ?? []).filter((r: any) => r.available !== false).map((r) => r.size).filter(Boolean);
  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || "");
  const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([]);
  const [reviews, setReviews] = useState<ApprovedReview[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (previewMode) return [];
    try {
      const saved = localStorage.getItem(cartKey);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [addedFeedback, setAddedFeedback] = useState(false);

  const logEvent = (eventType: string, metadata?: Record<string, unknown>) => {
    if (previewMode) return;
    fetch("/api/public/tryon-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, sessionId, eventType, metadata }),
      keepalive: true,
    }).catch(() => {});
  };

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    if (previewMode) return;
    try {
      localStorage.setItem(cartKey, JSON.stringify(next));
    } catch {}
  };

  const startCamera = async (dir: "user" | "environment" = facing) => {
    if (!vis.liveCameraTryOn) return;
    if (previewMode) {
      setCamStatus("live");
      setCamError(null);
      return;
    }
    setCamStatus("requesting");
    setCamError(null);
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (typeof window !== "undefined" && window.isSecureContext === false) {
        setCamError("Camera requires an HTTPS connection.");
        setCamStatus("unsupported");
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamStatus("unsupported");
        return;
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: dir }, width: { ideal: 1080 }, height: { ideal: 1440 } },
          audio: false,
        });
      } catch (err: any) {
        if (err?.name === "OverconstrainedError" || err?.name === "NotFoundError") {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw err;
        }
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        videoRef.current.muted = true;
        await videoRef.current.play().catch(() => {});
      }
      setCamStatus("live");
      logEvent("camera_permission_granted", { facing: dir });
    } catch (e: any) {
      const name = e?.name || "";
      if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
        setCamError("Allow camera permission in your browser settings and tap Retry.");
        setCamStatus("denied");
        logEvent("camera_permission_denied");
      } else {
        setCamError(e?.message || "Camera unavailable on this device.");
        setCamStatus("unsupported");
      }
    }
  };

  useEffect(() => {
    if (previewMode) {
      setCamStatus(vis.liveCameraTryOn ? "live" : "unsupported");
      return;
    }
    if (vis.liveCameraTryOn) startCamera(facing);
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewMode]);

  useEffect(() => {
    if (previewMode) return;
    if (vis.completeYourLook) {
      fetch(`/api/public/product-recommendations?productId=${encodeURIComponent(productId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.recommendations)) {
            setRecommendations(
              d.recommendations.map((rec: any) => ({
                id: rec.id,
                product_name: rec.product_name ?? rec.name ?? "Product",
                image_url: rec.image_url ?? rec.imageUrl ?? null,
                price: rec.price ?? null,
                brand: rec.brand ?? null,
                destination_url: rec.destination_url ?? rec.destinationUrl ?? null,
              })),
            );
          }
        })
        .catch(() => {});
    }

    if (vis.reviews) {
      fetch(`/api/public/reviews?productId=${encodeURIComponent(productId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.reviews)) {
            setReviews(
              d.reviews.map((rev: any) => ({
                id: rev.id,
                customer_name: rev.customer_name ?? rev.authorName ?? "Customer",
                rating: Number(rev.rating ?? 5),
                review_text: rev.review_text ?? rev.comment ?? "",
                tryon_photo_url: rev.tryon_photo_url ?? rev.photoUrl ?? null,
              })),
            );
          }
        })
        .catch(() => {});
    }
  }, [productId, vis.completeYourLook, vis.reviews, previewMode]);

  useEffect(() => {
    if (!processing) return;
    setProgress(8);
    const iv = setInterval(() => {
      setProgress((p) => (p >= 94 ? 94 : p + Math.max(0.6, (94 - p) * 0.05)));
    }, 350);
    return () => clearInterval(iv);
  }, [processing]);

  const flipCamera = () => {
    const next = facing === "user" ? "environment" : "user";
    setFacing(next);
    startCamera(next);
  };

  const attemptKeyRef = useRef<{ dataUrl: string; key: string } | null>(null);

  const composeWithPhoto = async (dataUrl: string) => {
    if (processing || !vis.aiPhotoTryOn) return;
    setOriginalPhotoUrl(dataUrl);
    setAiError(null);
    if (previewMode) {
      setAiResultUrl(imageUrl || dataUrl);
      setModeTab("upload");
      return;
    }
    if (!attemptKeyRef.current || attemptKeyRef.current.dataUrl !== dataUrl) {
      attemptKeyRef.current = {
        dataUrl,
        key: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      };
    }
    setProcessing(true);
    setModeTab("upload");
    logEvent("tryon_started", { mode: "photo" });

    try {
      const r = await fetch("/api/public/ar-compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          captureBase64: dataUrl,
          mode: "fashion",
          subtype: subtype ?? undefined,
          idempotencyKey: attemptKeyRef.current.key,
          sessionId,
          isRegeneration: Boolean(aiResultUrl),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 402 || j?.error === "insufficient_credits" || !r.ok) {
        throw new Error(getShopperTryOnErrorMessage(r.status, j));
      }
      if (j?.fallback || !j?.imageUrl) {
        throw new Error(getShopperTryOnErrorMessage(r.status, j));
      }
      attemptKeyRef.current = null;
      setAiResultUrl(j.imageUrl);
      logEvent("tryon_completed", { mode: "photo" });
    } catch (e: any) {
      setAiError(e?.message || getShopperTryOnErrorMessage(500, null));
      logEvent("tryon_failed", { message: e?.message });
    } finally {
      setProcessing(false);
    }
  };

  const waitForVideoFrame = (v: HTMLVideoElement, timeoutMs = 4000) =>
    new Promise<boolean>((resolve) => {
      const finish = () => {
        if (typeof requestAnimationFrame === "function") {
          requestAnimationFrame(() => resolve(true));
        } else {
          resolve(true);
        }
      };
      if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
        finish();
        return;
      }
      const t = setTimeout(() => {
        cleanup();
        resolve(false);
      }, timeoutMs);
      const onReady = () => {
        if (v.videoWidth > 0 && v.videoHeight > 0) {
          cleanup();
          finish();
        }
      };
      const cleanup = () => {
        clearTimeout(t);
        v.removeEventListener("loadeddata", onReady);
        v.removeEventListener("loadedmetadata", onReady);
        v.removeEventListener("canplay", onReady);
      };
      v.addEventListener("loadeddata", onReady);
      v.addEventListener("loadedmetadata", onReady);
      v.addEventListener("canplay", onReady);
    });

  const captureFromCamera = async () => {
    const video = videoRef.current;
    if (!video || camStatus !== "live") {
      fileInputRef.current?.click();
      return;
    }
    const ready = await waitForVideoFrame(video);
    if (!ready || !video.videoWidth || !video.videoHeight) {
      setAiError("Camera is still warming up — wait a moment and tap capture again.");
      return;
    }
    const canvas = canvasRef.current || document.createElement("canvas");
    canvasRef.current = canvas;
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (facing === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    if (!dataUrl || dataUrl.length < 2000) {
      setAiError("Capture failed — please try again.");
      return;
    }
    await composeWithPhoto(dataUrl);
  };

  const onFilePicked = async (file: File | null) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type.toLowerCase())) {
      setAiError("Please select a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAiError("Photo must be under 10 MB.");
      return;
    }
    try {
      const maxDim = 1280;
      if (typeof createImageBitmap === "function") {
        let bitmap: ImageBitmap | null = null;
        try {
          bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as any);
        } catch {
          bitmap = null;
        }
        if (bitmap) {
          const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
          const w = Math.round(bitmap.width * scale);
          const h = Math.round(bitmap.height * scale);
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const cx = c.getContext("2d");
          if (cx) {
            cx.drawImage(bitmap, 0, 0, w, h);
            bitmap.close?.();
            await composeWithPhoto(c.toDataURL("image/jpeg", 0.85));
            return;
          }
          bitmap.close?.();
        }
      }
      const reader = new FileReader();
      reader.onload = () => {
        const src = String(reader.result || "");
        const img = new Image();
        img.onload = async () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const cx = c.getContext("2d");
          if (!cx) {
            await composeWithPhoto(src);
            return;
          }
          cx.drawImage(img, 0, 0, w, h);
          await composeWithPhoto(c.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => composeWithPhoto(src);
        img.src = src;
      };
      reader.onerror = () => setAiError("Could not read the photo.");
      reader.readAsDataURL(file);
    } catch {
      setAiError("Could not read the photo.");
    }
  };

  const handleAddToCart = (item?: {
    id: string;
    name: string;
    brand?: string | null;
    price: string | null;
    imageUrl: string | null;
    destinationUrl: string | null;
    whatsappUrl?: string | null;
    requireSize?: boolean;
  }) => {
    const target = item ?? {
      id: productId,
      name: productName,
      brand: brandName ?? storeName ?? null,
      price: price ?? null,
      imageUrl,
      destinationUrl: safeDestUrl,
      whatsappUrl: safeWaUrl,
      requireSize: availableSizes.length > 0,
    };
    if (target.requireSize && !selectedSize) {
      setSizePromptOpen(true);
      return;
    }
    const chosenSize = target.id === productId ? selectedSize || null : null;
    const existingIdx = cart.findIndex((c) => c.id === target.id && c.size === chosenSize);
    let nextCart: CartItem[];
    if (existingIdx >= 0) {
      nextCart = cart.map((c, idx) =>
        idx === existingIdx ? { ...c, quantity: c.quantity + 1 } : c,
      );
    } else {
      nextCart = [
        ...cart,
        {
          id: target.id,
          name: target.name,
          brand: target.brand ?? null,
          price: target.price,
          size: chosenSize,
          quantity: 1,
          imageUrl: target.imageUrl,
          destinationUrl: target.destinationUrl,
          whatsappUrl: target.whatsappUrl ?? null,
        },
      ];
    }
    persistCart(nextCart);
    logEvent("add_to_cart", { itemId: target.id, size: chosenSize });
    if (!item) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const totalCartItems = cart.reduce((s, c) => s + c.quantity, 0);
  const numericPrices = cart
    .map((c) => {
      const m = (c.price || "").replace(/[^0-9.]/g, "");
      const n = Number(m);
      return Number.isFinite(n) && n > 0 ? n * c.quantity : null;
    })
    .filter((n): n is number => n !== null);
  const cartTotal =
    numericPrices.length === cart.length && cart.length > 0
      ? numericPrices.reduce((a, b) => a + b, 0).toFixed(2)
      : null;

  const avgRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : null;
  const reviewPhotos = reviews.filter((r) => r.tryon_photo_url).slice(0, 3);

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#F8FAFC] text-[#09090B]"
      style={{
        fontFamily: fontFamily
          ? `'${fontFamily}', -apple-system, BlinkMacSystemFont, sans-serif`
          : "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={storeLogoUrl || "/easibie-icon.svg"}
              alt={storeName || "Easibie"}
              className="w-8 h-8 rounded-lg object-cover border border-[#E4E4E7] shrink-0"
            />
            <span className="text-[17px] font-bold tracking-tight text-[#09090B] truncate">
              {storeName || "Easibie"}
            </span>
            {!isPaidMerchant && (
              <span className="hidden sm:inline-block rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#155EEF]">
                Virtual Try-On
              </span>
            )}
          </div>

          {vis.cart && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative w-10 h-10 rounded-full bg-white border border-[#E4E4E7] hover:bg-[#FAFAFA] grid place-items-center text-[#09090B] transition"
            >
              <ShoppingBag size={18} />
              {totalCartItems > 0 && (
                <span
                  style={{ background: primaryColor }}
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white grid place-items-center"
                >
                  {totalCartItems}
                </span>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Responsive Desktop (2-col) & Mobile (1-col) Main Content */}
      <main
        className={
          forceMobileLayout
            ? "mx-auto px-3.5 py-4"
            : "mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 py-4 lg:py-8"
        }
      >
        <div
          className={
            forceMobileLayout
              ? "grid grid-cols-1 gap-4 items-start"
              : "grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-10 items-start"
          }
        >
          {/* LEFT COLUMN: Camera / Before & After Comparison Stage */}
          <div className="space-y-3.5">
            {aiResultUrl && modeTab === "upload" ? (
              vis.beforeAfter ? (
                <BeforeAfterCompare
                  beforeUrl={originalPhotoUrl || aiResultUrl}
                  afterUrl={aiResultUrl}
                  productName={productName}
                  accentColor={primaryColor}
                  extraActions={
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAiResultUrl(null);
                          setModeTab(vis.liveCameraTryOn ? "live" : "upload");
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#09090B] hover:bg-[#F4F4F5]"
                      >
                        Back to Camera
                      </button>
                      {vis.shareCard && (
                        <button
                          type="button"
                          onClick={() => setShareCardOpen(true)}
                          style={{ background: primaryColor }}
                          className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Share Card
                        </button>
                      )}
                    </div>
                  }
                />
              ) : (
                <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-[#E4E4E7] bg-white">
                  <img
                    src={aiResultUrl}
                    alt={`AI preview of ${productName}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              )
            ) : (
              <div
                className={`relative w-full aspect-[3/4] max-h-[680px] rounded-[24px] overflow-hidden shadow-md ${
                  previewMode
                    ? "bg-gradient-to-b from-[#27272A] via-[#18181B] to-[#09090B]"
                    : "bg-[#09090B]"
                }`}
              >
                {previewMode ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={productName}
                        className="max-h-[68%] max-w-[68%] object-contain drop-shadow-2xl opacity-95"
                      />
                    ) : (
                      <Camera size={36} className="text-white/40" />
                    )}
                    <span className="mt-3 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-xs">
                      AI Try-On Preview
                    </span>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    playsInline
                    autoPlay
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }}
                  />
                )}
                <canvas ref={canvasRef} className="hidden" />

                {/* Top Camera Pill & Camera Flip (only when camera is actively streaming) */}
                {!previewMode && camStatus === "live" && (
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-3 py-1 text-[12px] font-medium text-white">
                      <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                      <span>Camera</span>
                    </div>
                    <button
                      type="button"
                      onClick={flipCamera}
                      aria-label="Switch camera"
                      className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center"
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>
                )}

                {/* Corner Framing Guides */}
                <div className="pointer-events-none absolute inset-5 z-10">
                  <div className="absolute top-6 left-0 w-6 h-6 border-t-2 border-l-2 border-white/85 rounded-tl-md" />
                  <div className="absolute top-6 right-0 w-6 h-6 border-t-2 border-r-2 border-white/85 rounded-tr-md" />
                  <div className="absolute bottom-14 left-0 w-6 h-6 border-b-2 border-l-2 border-white/85 rounded-bl-md" />
                  <div className="absolute bottom-14 right-0 w-6 h-6 border-b-2 border-r-2 border-white/85 rounded-br-md" />
                </div>

                {/* Floating Right Product Card (Mobile; desktop shows full right panel) */}
                <button
                  type="button"
                  onClick={() => setSizePromptOpen(true)}
                  className={`${forceMobileLayout ? "block" : "lg:hidden"} absolute right-3 top-1/2 -translate-y-1/2 z-20 w-[108px] rounded-2xl bg-white/95 backdrop-blur-md p-2 text-left shadow-lg border border-white/60`}
                >
                  <div className="w-full h-20 rounded-xl bg-[#F4F5F7] overflow-hidden flex items-center justify-center p-1">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={productName}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <Shirt size={24} className="text-[#9CA3AF]" />
                    )}
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold text-[#09090B] leading-tight line-clamp-2">
                    {productName}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#09090B]">
                    <span>{price || "View"}</span>
                    <ChevronRight size={12} className="text-[#6B7280]" />
                  </div>
                </button>

                {/* AI Photo Upload Stage when camera is not active (never in previewMode) */}
                {!previewMode && camStatus !== "live" && (
                  <div className="absolute inset-0 z-20 bg-[#09090B]/92 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 text-white">
                    <div
                      style={{ background: `${primaryColor}22`, color: primaryColor }}
                      className="w-12 h-12 rounded-2xl grid place-items-center mb-3"
                    >
                      <ImageIcon size={22} />
                    </div>
                    <div className="text-[15px] font-semibold">
                      Upload your photo to try on
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-white/75 max-w-[260px] m-0">
                      Choose a clear front-facing photo from your device to generate an AI Try-On preview.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      {vis.aiPhotoTryOn && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          style={{ background: primaryColor }}
                          className="rounded-full px-5 py-2 text-[12.5px] font-semibold text-white shadow-sm hover:opacity-95"
                        >
                          Choose Photo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startCamera()}
                        className="rounded-full bg-white/15 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-white/20"
                      >
                        Use Camera
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Camera Controls (only when camera is actively streaming) */}
                {!previewMode && camStatus === "live" && (
                  <div className="absolute bottom-3.5 left-0 right-0 z-20 flex items-center justify-center gap-6">
                    {vis.aiPhotoTryOn && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label="Upload photo from gallery"
                        className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center"
                      >
                        <ImageIcon size={18} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={captureFromCamera}
                      aria-label="Capture photo for try-on"
                      className="w-16 h-16 rounded-full bg-white ring-4 ring-white/40 shadow-xl grid place-items-center text-[#09090B] active:scale-95 transition-transform"
                    >
                      <Camera size={24} />
                    </button>

                    {vis.completeYourLook && (
                      <button
                        type="button"
                        onClick={() =>
                          lookSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                        }
                        aria-label="Browse matching clothing items"
                        className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md text-white grid place-items-center"
                      >
                        <Shirt size={18} />
                      </button>
                    )}
                  </div>
                )}

                {/* Processing Overlay */}
                {processing && (
                  <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center">
                    <div
                      style={{ borderColor: primaryColor, borderTopColor: "transparent" }}
                      className="w-14 h-14 rounded-full border-2 animate-spin mb-3"
                    />
                    <div className="text-[14px] font-semibold">
                      Generating AI Try-On… {Math.round(progress)}%
                    </div>
                    <div className="text-[11.5px] text-white/70 mt-1">
                      Fitting {productName} onto your photo
                    </div>
                  </div>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(e) => onFilePicked(e.target.files?.[0] ?? null)}
            />

            {aiError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700 flex items-center justify-between gap-2">
                <span>{aiError}</span>
                <button type="button" onClick={() => setAiError(null)} className="text-red-500">
                  <X size={14} />
                </button>
              </div>
            )}

            {/* AI Photo Try-On Upload CTA */}
            {vis.aiPhotoTryOn && (
              <button
                type="button"
                onClick={() => {
                  setModeTab("upload");
                  fileInputRef.current?.click();
                }}
                style={{ background: primaryColor, color: "#fff" }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-full inline-flex items-center justify-center gap-2 text-[13px] font-semibold shadow-xs transition hover:opacity-95"
              >
                <ImageIcon size={15} className="shrink-0" />
                <span>Upload Photo for AI Try-On</span>
              </button>
            )}
          </div>

          {/* RIGHT COLUMN: Product Details, Smart Size, Complete Your Look, Reviews & Add to Cart */}
          <div className="space-y-4">
            {/* Desktop Product Summary Card */}
            <div className={`${forceMobileLayout ? "hidden" : "hidden lg:flex"} items-center gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-4`}>
              <div className="w-20 h-20 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center p-2 shrink-0">
                {imageUrl ? (
                  <img src={imageUrl} alt={productName} className="max-h-full max-w-full object-contain" />
                ) : (
                  <Shirt size={24} className="text-[#A1A1AA]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                {brandName && (
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                    {brandName}
                  </div>
                )}
                <h1 className="text-[20px] font-bold text-[#09090B] m-0 truncate">{productName}</h1>
                <div className="mt-1 flex items-center gap-3 text-[13px]">
                  {price && <span className="font-bold text-[#09090B]">{price}</span>}
                  {safeDestUrl && (
                    <a
                      href={safeDestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => logEvent("product_link_click", { destinationUrl: safeDestUrl })}
                      style={{ color: primaryColor }}
                      className="inline-flex items-center gap-1 font-medium hover:underline"
                    >
                      View Product <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Size Selector Pills (when sizes configured) */}
            {availableSizes.length > 0 && (
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-3.5">
                <div className="flex items-center justify-between text-[12px] mb-2">
                  <span className="font-semibold text-[#09090B]">Select Size</span>
                  {selectedSize && (
                    <span className="text-[#71717A]">Selected: {selectedSize}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      style={
                        selectedSize === sz
                          ? { borderColor: primaryColor, background: "#EEF4FF", color: primaryColor }
                          : undefined
                      }
                      className="px-3.5 py-1.5 rounded-lg border border-[#E4E4E7] text-[12.5px] font-semibold text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Smart Size & Size Guard Full-Width Cards */}
            {(vis.smartSize || vis.sizeGuard) && (
              <div className="grid grid-cols-1 gap-2.5">
                {vis.smartSize && (
                  <button
                    type="button"
                    onClick={() => {
                      setCommerceTab("size");
                      setCommerceOpen(true);
                    }}
                    className="w-full rounded-2xl bg-white border border-[#E4E4E7] p-3.5 shadow-xs flex items-center justify-between gap-2.5 text-left hover:border-[#D4D4D8] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{ color: primaryColor }}
                        className="w-9 h-9 rounded-full bg-[#EEF4FF] grid place-items-center shrink-0"
                      >
                        <Ruler size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-[#09090B]">Smart Size</div>
                        <div className="text-[11.5px] text-[#71717A]">Find your perfect fit</div>
                      </div>
                    </div>
                    <ChevronRight size={15} className="text-[#A1A1AA] shrink-0" />
                  </button>
                )}

                {vis.sizeGuard && (
                  <button
                    type="button"
                    onClick={() => {
                      setCommerceTab("size");
                      setCommerceOpen(true);
                    }}
                    className="w-full rounded-2xl bg-white border border-[#E4E4E7] p-3.5 shadow-xs flex items-center justify-between gap-2.5 text-left hover:border-[#D4D4D8] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">
                        <ShieldCheck size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-[#09090B]">Size Guard</div>
                        <div className="text-[11.5px] text-[#71717A]">Avoid size mistakes</div>
                      </div>
                    </div>
                    <ChevronRight size={15} className="text-[#A1A1AA] shrink-0" />
                  </button>
                )}
              </div>
            )}

            {/* Complete Your Look Horizontal Carousel */}
            {vis.completeYourLook && (
              <div ref={lookSectionRef}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-[15px] font-bold text-[#09090B] m-0">Complete Your Look</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setCommerceTab("mix_match");
                      setCommerceOpen(true);
                    }}
                    style={{ color: primaryColor }}
                    className="text-[12.5px] font-semibold"
                  >
                    See All →
                  </button>
                </div>

                {recommendations.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-[#E4E4E7] p-3 text-[12px] text-[#71717A]">
                    No matching catalog items configured for this store yet.
                  </div>
                ) : (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {recommendations.map((rec) => {
                      const recHref = validateSafeProductUrl(rec.destination_url) || `/ar/view/${rec.id}`;
                      const isExternal = /^https?:\/\//i.test(recHref);
                      return (
                        <div
                          key={rec.id}
                          className="w-[136px] shrink-0 rounded-2xl bg-white border border-[#E4E4E7] p-2.5 shadow-xs flex flex-col justify-between"
                        >
                          <a
                            href={recHref}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            onClick={() => logEvent("mix_match_click", { targetProductId: rec.id })}
                            className="block group"
                          >
                            <div className="w-full h-24 rounded-xl bg-[#FAFAFA] overflow-hidden flex items-center justify-center p-1.5 border border-[#F4F4F5]">
                              {rec.image_url ? (
                                <img
                                  src={rec.image_url}
                                  alt={rec.product_name}
                                  className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform"
                                />
                              ) : (
                                <Shirt size={22} className="text-[#A1A1AA]" />
                              )}
                            </div>
                            <div className="mt-2 text-[12px] font-semibold text-[#09090B] truncate">
                              {rec.product_name}
                            </div>
                          </a>
                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            <span className="text-[12px] font-bold text-[#09090B] truncate">
                              {rec.price || "View"}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleAddToCart({
                                  id: rec.id,
                                  name: rec.product_name,
                                  brand: rec.brand ?? storeName ?? null,
                                  price: rec.price ?? null,
                                  imageUrl: rec.image_url,
                                  destinationUrl: validateSafeProductUrl(rec.destination_url),
                                  requireSize: false,
                                })
                              }
                              aria-label={`Add ${rec.product_name} to cart`}
                              style={{ color: primaryColor }}
                              className="w-7 h-7 rounded-full bg-[#EEF4FF] grid place-items-center shrink-0 hover:bg-[#DBEAFE]"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Customer Reviews Compact Card */}
            {vis.reviews && (
              <button
                type="button"
                onClick={() => {
                  setCommerceTab("reviews");
                  setCommerceOpen(true);
                }}
                className="w-full rounded-2xl bg-white border border-[#E4E4E7] p-3 shadow-xs flex items-center gap-3 text-left hover:border-[#D4D4D8] transition"
              >
                <div className="flex -space-x-2 shrink-0">
                  {reviewPhotos.length > 0 ? (
                    reviewPhotos.map((rp) => (
                      <img
                        key={rp.id}
                        src={rp.tryon_photo_url!}
                        alt={rp.customer_name}
                        className="w-8 h-8 rounded-full object-cover border-2 border-white"
                      />
                    ))
                  ) : (
                    <div
                      style={{ color: primaryColor }}
                      className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[12px] font-bold grid place-items-center border-2 border-white"
                    >
                      <Star size={14} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {avgRating !== null ? (
                    <>
                      <div className="flex items-center gap-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={13}
                            fill={s <= Math.round(avgRating) ? "currentColor" : "none"}
                          />
                        ))}
                        <span className="ml-1 text-[11px] font-semibold text-[#09090B]">
                          {avgRating}
                        </span>
                      </div>
                      <div className="text-[12px] font-medium text-[#09090B] truncate mt-0.5">
                        “{reviews[0].review_text}”
                      </div>
                      <div className="text-[10.5px] text-[#71717A]">
                        {reviews.length} approved customer {reviews.length === 1 ? "review" : "reviews"}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-[12.5px] font-semibold text-[#09090B]">Customer Reviews</div>
                      <div className="text-[11px] text-[#71717A]">
                        No reviews yet — tap to share your fit feedback
                      </div>
                    </>
                  )}
                </div>
                <ChevronRight size={15} className="text-[#A1A1AA] shrink-0" />
              </button>
            )}

            {/* Add to Cart + WhatsApp Order Actions */}
            {vis.cart && (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleAddToCart()}
                  style={{ background: primaryColor }}
                  className="w-full min-h-[50px] rounded-2xl text-white font-semibold text-[15px] shadow-sm flex items-center justify-center gap-2 transition hover:opacity-95"
                >
                  {addedFeedback ? (
                    <>
                      <Check size={18} /> Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={18} /> Add to Cart
                      {selectedSize ? ` · ${selectedSize}` : ""}
                    </>
                  )}
                </button>

                {safeWaUrl && (
                  <a
                    href={
                      buildWhatsAppHref(
                        safeWaUrl,
                        {
                          id: productId,
                          name: productName,
                          brand: brandName ?? storeName ?? null,
                          price: price ?? null,
                          size: selectedSize || null,
                          quantity: 1,
                          imageUrl,
                          destinationUrl: safeDestUrl,
                          whatsappUrl: safeWaUrl,
                        },
                        typeof window !== "undefined" ? window.location.href : "",
                      ) || safeWaUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => logEvent("product_link_click", { channel: "whatsapp" })}
                    className="w-full min-h-[44px] rounded-xl border border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold text-[13.5px] flex items-center justify-center gap-2 hover:bg-emerald-100"
                  >
                    <MessageCircle size={16} /> Order on WhatsApp
                  </a>
                )}
              </div>
            )}

            {showBranding && (
              <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
                <img src="/easibie-icon.svg" alt="Easibie" className="w-4 h-4 rounded" />
                <span>Powered by Easibie</span>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Size Quick-Select Modal */}
      {sizePromptOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setSizePromptOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl bg-white p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold text-[#09090B]">{productName}</div>
              <button
                type="button"
                onClick={() => setSizePromptOpen(false)}
                className="text-[#71717A]"
              >
                <X size={18} />
              </button>
            </div>
            {availableSizes.length > 0 ? (
              <div>
                <div className="text-[12px] font-medium text-[#71717A] mb-2">Select Size</div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      style={
                        selectedSize === sz
                          ? { borderColor: primaryColor, background: "#EEF4FF", color: primaryColor }
                          : undefined
                      }
                      className="px-4 py-2 rounded-xl text-[13px] font-semibold border border-[#E4E4E7] text-[#09090B]"
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] text-[#71717A] m-0">Standard fit — ready to add to cart.</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSizePromptOpen(false);
                  handleAddToCart({
                    id: productId,
                    name: productName,
                    brand: brandName ?? storeName ?? null,
                    price: price ?? null,
                    imageUrl,
                    destinationUrl: safeDestUrl,
                    whatsappUrl: safeWaUrl,
                    requireSize: false,
                  });
                }}
                style={{ background: primaryColor }}
                className="flex-1 rounded-xl py-2.5 text-[13px] font-semibold text-white"
              >
                Add to Cart
              </button>
              {safeDestUrl && (
                <a
                  href={safeDestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => logEvent("product_link_click", { destinationUrl: safeDestUrl })}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] px-3.5 py-2.5 text-[13px] font-medium text-[#09090B]"
                >
                  Store Page <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Merchant-Isolated Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-[420px] bg-white h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <div className="text-[16px] font-bold text-[#09090B]">
                Shopping Bag ({totalCartItems})
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="w-8 h-8 rounded-lg border border-[#E4E4E7] grid place-items-center text-[#52525B]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-[#71717A]">
                  Your bag is empty.
                </div>
              ) : (
                cart.map((item, idx) => {
                  const itemWa = item.whatsappUrl
                    ? buildWhatsAppHref(
                        item.whatsappUrl,
                        item,
                        typeof window !== "undefined" ? window.location.href : "",
                      )
                    : null;
                  return (
                    <div
                      key={`${item.id}-${item.size || "std"}-${idx}`}
                      className="rounded-xl border border-[#E4E4E7] p-3 flex gap-3"
                    >
                      <div className="w-16 h-16 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center p-1 shrink-0">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Shirt size={20} className="text-[#A1A1AA]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        {item.brand && (
                          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                            {item.brand}
                          </div>
                        )}
                        {(() => {
                          const rawItemUrl = validateSafeProductUrl(item.destinationUrl) || itemWa;
                          const itemHref = rawItemUrl
                            ? buildWhatsAppHref(
                                rawItemUrl,
                                item,
                                typeof window !== "undefined" ? window.location.href : "",
                              ) || rawItemUrl
                            : null;
                          return itemHref ? (
                            <a
                              href={itemHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#09090B" }}
                              className="block text-[13px] font-semibold truncate hover:underline"
                            >
                              {item.name}
                            </a>
                          ) : (
                            <div className="text-[13px] font-semibold text-[#09090B] truncate">
                              {item.name}
                            </div>
                          );
                        })()}
                        <div className="text-[11.5px] text-[#52525B]">
                          {item.size ? `Size ${item.size}` : "Standard"}
                          {item.price ? ` · ${item.price}` : ""}
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center rounded-lg border border-[#E4E4E7]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => {
                                if (item.quantity <= 1) {
                                  persistCart(cart.filter((_, i) => i !== idx));
                                } else {
                                  persistCart(
                                    cart.map((c, i) =>
                                      i === idx ? { ...c, quantity: c.quantity - 1 } : c,
                                    ),
                                  );
                                }
                              }}
                              className="p-1 text-[#52525B]"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-2 text-[12px] font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                persistCart(
                                  cart.map((c, i) =>
                                    i === idx ? { ...c, quantity: c.quantity + 1 } : c,
                                  ),
                                )
                              }
                              className="p-1 text-[#52525B]"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            {item.destinationUrl && (
                              <a
                                href={item.destinationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: primaryColor }}
                                className="text-[11px] font-medium hover:underline"
                              >
                                View Product
                              </a>
                            )}
                            {itemWa && (
                              <a
                                href={itemWa}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-medium text-emerald-700 hover:underline"
                              >
                                WhatsApp
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => persistCart(cart.filter((_, i) => i !== idx))}
                              aria-label="Remove item"
                              className="text-red-600 p-1"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-5 border-t border-[#E4E4E7] bg-[#FAFAFA] space-y-2.5">
              {cartTotal !== null && (
                <div className="flex items-center justify-between text-[14px] font-bold text-[#09090B]">
                  <span>Estimated Total</span>
                  <span>${cartTotal}</span>
                </div>
              )}
              {safeDestUrl && cart.length > 0 && (
                <a
                  href={safeDestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: primaryColor }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-3 text-[13.5px] font-semibold text-white"
                >
                  Continue to Store <ExternalLink size={14} />
                </a>
              )}
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2.5 text-[13px] font-medium text-[#09090B]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}

      {aiResultUrl && vis.shareCard && (
        <ShareCardModal
          open={shareCardOpen}
          onClose={() => setShareCardOpen(false)}
          resultUrl={aiResultUrl}
          beforeUrl={originalPhotoUrl}
          productName={productName}
          storeName={storeName}
          shareUrl={typeof window !== "undefined" ? window.location.href : ""}
          onCardCreated={(template) => logEvent("share_card_created", { template })}
        />
      )}

      <CustomerCommercePanel
        open={commerceOpen}
        initialTab={commerceTab}
        onClose={() => setCommerceOpen(false)}
        productId={productId}
        productName={productName}
        category={category}
        sizeChart={sizeChart || null}
        sizeGuardEnabled={vis.sizeGuard}
        destinationUrl={safeDestUrl}
        tryOnResultUrl={aiResultUrl}
        onLogEvent={logEvent}
      />
    </div>
  );
}
