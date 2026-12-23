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
  Sparkles,
  Star,
  Plus,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { BeforeAfterCompare } from "./BeforeAfterCompare";
import { ShareCardModal } from "./ShareCardModal";
import { CustomerCommercePanel } from "./CustomerCommercePanel";
import type { ProductSizeChart } from "@/lib/commerce/smart-size";
import { validateSafeProductUrl } from "@/lib/commerce/upsell";

interface RecommendedProduct {
  id: string;
  product_name: string;
  image_url: string | null;
  price?: string | null;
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
  price: string | null;
  size: string | null;
  imageUrl: string | null;
  destinationUrl: string | null;
}

export interface MobileCustomerTryOnProps {
  productId: string;
  productName: string;
  category: string;
  subtype?: string | null;
  imageUrl: string | null;
  price?: string | null;
  destinationUrl?: string | null;
  sizeChart?: ProductSizeChart | null;
  sizeGuardEnabled?: boolean;
  storeName?: string | null;
  defaultCam?: "front" | "back";
  sessionId: string;
}

export function MobileCustomerTryOn({
  productId,
  productName,
  category,
  subtype,
  imageUrl,
  price,
  destinationUrl,
  sizeChart,
  sizeGuardEnabled = true,
  storeName,
  defaultCam = "front",
  sessionId,
}: MobileCustomerTryOnProps) {
  const safeDestUrl = validateSafeProductUrl(destinationUrl);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lookSectionRef = useRef<HTMLDivElement | null>(null);

  const [modeTab, setModeTab] = useState<"live" | "upload">("live");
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

  // Product / Commerce state
  const availableSizes = (sizeChart?.rows ?? []).map((r) => r.size).filter(Boolean);
  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || "");
  const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([]);
  const [reviews, setReviews] = useState<ApprovedReview[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("easibie_store_cart");
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [addedFeedback, setAddedFeedback] = useState(false);

  const logEvent = (eventType: string, metadata?: Record<string, unknown>) => {
    fetch("/api/public/tryon-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, sessionId, eventType, metadata }),
      keepalive: true,
    }).catch(() => {});
  };

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem("easibie_store_cart", JSON.stringify(next));
    } catch {}
  };

  // Start real browser camera
  const startCamera = async (dir: "user" | "environment" = facing) => {
    setCamStatus("requesting");
    setCamError(null);
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (typeof window !== "undefined" && window.isSecureContext === false) {
        setCamError("Camera requires HTTPS.");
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
        setCamError("Allow camera access in your browser settings to preview live.");
        setCamStatus("denied");
        logEvent("camera_permission_denied");
      } else {
        setCamError(e?.message || "Camera unavailable on this device.");
        setCamStatus("unsupported");
      }
    }
  };

  useEffect(() => {
    startCamera(facing);
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load real same-merchant recommendations & real approved reviews
  useEffect(() => {
    fetch(`/api/public/product-recommendations?productId=${encodeURIComponent(productId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.recommendations)) setRecommendations(d.recommendations);
      })
      .catch(() => {});

    fetch(`/api/public/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.reviews)) setReviews(d.reviews);
      })
      .catch(() => {});
  }, [productId]);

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

  const composeWithPhoto = async (dataUrl: string) => {
    if (processing) return;
    setOriginalPhotoUrl(dataUrl);
    setAiError(null);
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
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `Try-on failed (${r.status})`);
      if (j?.fallback || !j?.imageUrl) {
        throw new Error(
          j?.reason === "credits_exhausted"
            ? "AI try-on is temporarily out of credits."
            : "AI try-on could not complete. Please retry.",
        );
      }
      setAiResultUrl(j.imageUrl);
      logEvent("tryon_completed", { mode: "photo" });
    } catch (e: any) {
      setAiError(e?.message || "Could not generate try-on preview.");
      logEvent("tryon_failed", { message: e?.message });
    } finally {
      setProcessing(false);
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || camStatus !== "live") {
      fileInputRef.current?.click();
      return;
    }
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (facing === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    composeWithPhoto(dataUrl);
  };

  const onFilePicked = (file: File | null) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAiError("Please select a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAiError("Photo must be under 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") composeWithPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddToCart = (item?: {
    id: string;
    name: string;
    price: string | null;
    imageUrl: string | null;
    destinationUrl: string | null;
    requireSize?: boolean;
  }) => {
    const target = item ?? {
      id: productId,
      name: productName,
      price: price ?? null,
      imageUrl,
      destinationUrl: safeDestUrl,
      requireSize: availableSizes.length > 0,
    };
    if (target.requireSize && !selectedSize) {
      setSizePromptOpen(true);
      return;
    }
    const entry: CartItem = {
      id: target.id,
      name: target.name,
      price: target.price,
      size: target.id === productId ? selectedSize || null : null,
      imageUrl: target.imageUrl,
      destinationUrl: target.destinationUrl,
    };
    persistCart([...cart, entry]);
    logEvent("add_to_cart", { itemId: target.id, size: entry.size });
    if (!item) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const avgRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : null;

  const reviewPhotos = reviews.filter((r) => r.tryon_photo_url).slice(0, 3);

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{
        background: "linear-gradient(180deg, #F6F4FF 0%, #FFFFFF 48%, #F8F7FF 100%)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="mx-auto max-w-[430px] min-h-screen flex flex-col px-4 pt-3 pb-6">
        {/* 1. Compact Mobile Header */}
        <header className="flex items-center justify-between py-2 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#5B4CF5] text-white grid place-items-center shadow-xs">
              <Sparkles size={16} />
            </div>
            <span className="text-[19px] font-bold tracking-tight text-[#111827]">
              {storeName || "Easibie"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative w-10 h-10 rounded-full bg-white border border-[#E5E7EB] shadow-xs grid place-items-center text-[#111827]"
          >
            <ShoppingBag size={18} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B4CF5] text-[10px] font-bold text-white grid place-items-center">
                {cart.length}
              </span>
            )}
          </button>
        </header>

        {/* 2. Main Live Camera / Try-On Area */}
        <div className="relative w-full aspect-[3/4] rounded-[24px] overflow-hidden bg-[#111827] shadow-[0_14px_34px_-14px_rgba(17,24,39,0.28)]">
          {aiResultUrl && modeTab === "upload" ? (
            <div className="absolute inset-0 bg-black">
              <BeforeAfterCompare
                beforeUrl={originalPhotoUrl || aiResultUrl}
                afterUrl={aiResultUrl}
                productName={productName}
              />
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
                <button
                  type="button"
                  onClick={() => {
                    setAiResultUrl(null);
                    setModeTab("live");
                  }}
                  className="pointer-events-auto rounded-full bg-black/55 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold text-white"
                >
                  Back to Camera
                </button>
                <button
                  type="button"
                  onClick={() => setShareCardOpen(true)}
                  className="pointer-events-auto rounded-full bg-[#5B4CF5] px-3 py-1.5 text-[11px] font-semibold text-white"
                >
                  Share Card
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="absolute inset-0 w-full h-full object-cover"
                style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }}
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Top Live Pill & Camera Flip */}
              <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md px-3 py-1 text-[12px] font-medium text-white">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      camStatus === "live" ? "bg-[#22C55E] animate-pulse" : "bg-amber-400"
                    }`}
                  />
                  <span>{camStatus === "live" ? "Live" : "Camera"}</span>
                </div>
                <button
                  type="button"
                  onClick={flipCamera}
                  aria-label="Switch camera"
                  className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md text-white grid place-items-center"
                >
                  <RefreshCw size={16} />
                </button>
              </div>

              {/* Framing Corner Guides */}
              <div className="pointer-events-none absolute inset-5 z-10">
                <div className="absolute top-6 left-0 w-6 h-6 border-t-2 border-l-2 border-white/85 rounded-tl-md" />
                <div className="absolute top-6 right-0 w-6 h-6 border-t-2 border-r-2 border-white/85 rounded-tr-md" />
                <div className="absolute bottom-14 left-0 w-6 h-6 border-b-2 border-l-2 border-white/85 rounded-bl-md" />
                <div className="absolute bottom-14 right-0 w-6 h-6 border-b-2 border-r-2 border-white/85 rounded-br-md" />
              </div>

              {/* Floating Right Product Card */}
              <button
                type="button"
                onClick={() => setSizePromptOpen(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-[108px] rounded-2xl bg-white/95 backdrop-blur-md p-2 text-left shadow-lg border border-white/60"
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
                <div className="mt-1.5 text-[11px] font-semibold text-[#111827] leading-tight line-clamp-2">
                  {productName}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#111827]">
                  <span>{price || "View"}</span>
                  <ChevronRight size={12} className="text-[#6B7280]" />
                </div>
              </button>

              {/* Permission Denied / Unsupported State */}
              {(camStatus === "denied" || camStatus === "unsupported") && (
                <div className="absolute inset-0 z-20 bg-[#111827]/90 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 text-white">
                  <Camera size={28} className="text-[#A5B4FC] mb-2" />
                  <div className="text-[14px] font-semibold">
                    {camStatus === "denied" ? "Camera access needed" : "Camera unavailable"}
                  </div>
                  <p className="mt-1 text-[12px] text-white/75 max-w-[240px]">
                    {camError || "Allow camera permission or upload a photo below to try on."}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => startCamera()}
                      className="rounded-full bg-[#5B4CF5] px-3.5 py-1.5 text-[12px] font-semibold text-white"
                    >
                      Retry Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full bg-white/15 px-3.5 py-1.5 text-[12px] font-semibold text-white"
                    >
                      Upload Photo
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Camera Controls */}
              <div className="absolute bottom-3.5 left-0 right-0 z-20 flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload photo from gallery"
                  className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md text-white grid place-items-center"
                >
                  <ImageIcon size={18} />
                </button>

                <button
                  type="button"
                  onClick={captureFromCamera}
                  aria-label="Capture photo for try-on"
                  className="w-16 h-16 rounded-full bg-white ring-4 ring-white/40 shadow-xl grid place-items-center text-[#111827] active:scale-95 transition-transform"
                >
                  <Camera size={24} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    lookSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                  }
                  aria-label="Browse clothing items"
                  className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-md text-white grid place-items-center"
                >
                  <Shirt size={18} />
                </button>
              </div>
            </>
          )}

          {/* Processing Overlay */}
          {processing && (
            <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center">
              <div className="w-14 h-14 rounded-full border-2 border-[#5B4CF5] border-t-transparent animate-spin mb-3" />
              <div className="text-[14px] font-semibold">Generating AI Try-On… {Math.round(progress)}%</div>
              <div className="text-[11.5px] text-white/70 mt-1">Fitting {productName} onto your photo</div>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => onFilePicked(e.target.files?.[0] ?? null)}
        />

        {aiError && (
          <div className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700 flex items-center justify-between gap-2">
            <span>{aiError}</span>
            <button type="button" onClick={() => setAiError(null)} className="text-red-500">
              <X size={14} />
            </button>
          </div>
        )}

        {/* 3. Live Camera / Upload Photo Segmented Control */}
        <div className="mt-3.5 rounded-full bg-white p-1 border border-[#ECEAF6] shadow-xs grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => {
              setModeTab("live");
              if (camStatus !== "live") startCamera();
            }}
            className={`min-h-[40px] rounded-full inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition ${
              modeTab === "live"
                ? "bg-[#5B4CF5] text-white shadow-xs"
                : "text-[#1F2937] hover:bg-[#F9FAFB]"
            }`}
          >
            <Camera size={15} /> Live Camera
          </button>
          <button
            type="button"
            onClick={() => {
              setModeTab("upload");
              if (!aiResultUrl) fileInputRef.current?.click();
            }}
            className={`min-h-[40px] rounded-full inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition ${
              modeTab === "upload"
                ? "bg-[#5B4CF5] text-white shadow-xs"
                : "text-[#1F2937] hover:bg-[#F9FAFB]"
            }`}
          >
            <ImageIcon size={15} /> Upload Photo
          </button>
        </div>

        {/* 4. Smart Size & Size Guard Side-by-Side Cards */}
        <div className="mt-3.5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setCommerceTab("size");
              setCommerceOpen(true);
            }}
            className="rounded-2xl bg-white border border-[#ECEAF6] p-3 shadow-xs flex items-center justify-between gap-2 text-left hover:border-[#D4D0F5] transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-[#EEF0FF] text-[#5B4CF5] grid place-items-center shrink-0">
                <Ruler size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#111827] truncate">Smart Size</div>
                <div className="text-[10.5px] text-[#6B7280] truncate">Find your perfect fit</div>
              </div>
            </div>
            <ChevronRight size={14} className="text-[#9CA3AF] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setCommerceTab("size");
              setCommerceOpen(true);
            }}
            className="rounded-2xl bg-white border border-[#ECEAF6] p-3 shadow-xs flex items-center justify-between gap-2 text-left hover:border-[#D4D0F5] transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center shrink-0">
                <ShieldCheck size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#111827] truncate">Size Guard</div>
                <div className="text-[10.5px] text-[#6B7280] truncate">Avoid size mistakes</div>
              </div>
            </div>
            <ChevronRight size={14} className="text-[#9CA3AF] shrink-0" />
          </button>
        </div>

        {/* 5. Complete Your Look Carousel */}
        <div ref={lookSectionRef} className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[15px] font-bold text-[#111827] m-0">Complete Your Look</h2>
            <button
              type="button"
              onClick={() => {
                setCommerceTab("mix_match");
                setCommerceOpen(true);
              }}
              className="text-[12.5px] font-semibold text-[#5B4CF5]"
            >
              See All →
            </button>
          </div>

          {recommendations.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#ECEAF6] p-3 text-[12px] text-[#6B7280]">
              No matching catalog items configured for this store yet.
            </div>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="w-[120px] shrink-0 rounded-2xl bg-white border border-[#ECEAF6] p-2 shadow-xs flex flex-col justify-between"
                >
                  <a
                    href={`/ar/view/${rec.id}`}
                    onClick={() => logEvent("mix_match_click", { targetProductId: rec.id })}
                    className="block"
                  >
                    <div className="w-full h-20 rounded-xl bg-[#F4F3FA] overflow-hidden flex items-center justify-center p-1">
                      {rec.image_url ? (
                        <img
                          src={rec.image_url}
                          alt={rec.product_name}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <Shirt size={20} className="text-[#9CA3AF]" />
                      )}
                    </div>
                  </a>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <span className="text-[12px] font-bold text-[#111827] truncate">
                      {rec.price || rec.product_name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToCart({
                          id: rec.id,
                          name: rec.product_name,
                          price: rec.price ?? null,
                          imageUrl: rec.image_url,
                          destinationUrl: validateSafeProductUrl(rec.destination_url),
                          requireSize: false,
                        })
                      }
                      aria-label={`Add ${rec.product_name} to cart`}
                      className="w-7 h-7 rounded-full bg-[#EEF0FF] text-[#5B4CF5] grid place-items-center shrink-0 hover:bg-[#E0E3FF]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. Customer Reviews Compact Card */}
        <button
          type="button"
          onClick={() => {
            setCommerceTab("reviews");
            setCommerceOpen(true);
          }}
          className="mt-3.5 w-full rounded-2xl bg-white border border-[#ECEAF6] p-3 shadow-xs flex items-center gap-3 text-left hover:border-[#D4D0F5] transition"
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
              <div className="w-8 h-8 rounded-full bg-[#EEF0FF] text-[#5B4CF5] text-[12px] font-bold grid place-items-center border-2 border-white">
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
                  <span className="ml-1 text-[11px] font-semibold text-[#111827]">{avgRating}</span>
                </div>
                <div className="text-[12px] font-medium text-[#111827] truncate mt-0.5">
                  “{reviews[0].review_text}”
                </div>
                <div className="text-[10.5px] text-[#6B7280]">
                  {reviews.length} approved customer {reviews.length === 1 ? "review" : "reviews"}
                </div>
              </>
            ) : (
              <>
                <div className="text-[12.5px] font-semibold text-[#111827]">Customer Reviews</div>
                <div className="text-[11px] text-[#6B7280]">
                  No reviews yet — tap to share your fit feedback
                </div>
              </>
            )}
          </div>
          <ChevronRight size={15} className="text-[#9CA3AF] shrink-0" />
        </button>

        {/* 7. Bottom Purple Add to Cart CTA */}
        <div className="mt-4 pt-1">
          <button
            type="button"
            onClick={() => handleAddToCart()}
            className="w-full min-h-[50px] rounded-2xl bg-[#5B4CF5] hover:bg-[#4B3CE0] text-white font-semibold text-[15px] shadow-[0_12px_28px_-10px_rgba(91,76,245,0.65)] flex items-center justify-center gap-2 transition"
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
        </div>
      </div>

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
              <div className="text-[15px] font-bold text-[#111827]">{productName}</div>
              <button
                type="button"
                onClick={() => setSizePromptOpen(false)}
                className="text-[#6B7280]"
              >
                <X size={18} />
              </button>
            </div>
            {availableSizes.length > 0 ? (
              <div>
                <div className="text-[12px] font-medium text-[#6B7280] mb-2">Select Size</div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-2 rounded-xl text-[13px] font-semibold border ${
                        selectedSize === sz
                          ? "border-[#5B4CF5] bg-[#EEF0FF] text-[#5B4CF5]"
                          : "border-[#E5E7EB] text-[#111827]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] text-[#6B7280] m-0">Standard fit — ready to add to cart.</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSizePromptOpen(false);
                  handleAddToCart({
                    id: productId,
                    name: productName,
                    price: price ?? null,
                    imageUrl,
                    destinationUrl: safeDestUrl,
                    requireSize: false,
                  });
                }}
                className="flex-1 rounded-xl bg-[#5B4CF5] py-2.5 text-[13px] font-semibold text-white"
              >
                Add to Cart
              </button>
              {safeDestUrl && (
                <a
                  href={safeDestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => logEvent("product_link_click", { destinationUrl: safeDestUrl })}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-[13px] font-medium text-[#111827]"
                >
                  Store Page <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Store Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl bg-white p-5 space-y-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold text-[#111827]">
                Shopping Bag ({cart.length})
              </div>
              <button type="button" onClick={() => setCartOpen(false)} className="text-[#6B7280]">
                <X size={18} />
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="text-[13px] text-[#6B7280] m-0">Your bag is empty.</p>
            ) : (
              <div className="space-y-2.5">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] p-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#111827] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        {item.size ? `Size ${item.size}` : "Standard"}{" "}
                        {item.price ? `· ${item.price}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => persistCart(cart.filter((_, i) => i !== idx))}
                      className="text-[11px] text-red-600 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {safeDestUrl && (
                  <a
                    href={safeDestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5B4CF5] py-3 text-[13px] font-semibold text-white"
                  >
                    Continue to Store Checkout <ExternalLink size={14} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {aiResultUrl && (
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
        sizeGuardEnabled={sizeGuardEnabled}
        destinationUrl={safeDestUrl}
        tryOnResultUrl={aiResultUrl}
        onLogEvent={logEvent}
      />
    </div>
  );
}
