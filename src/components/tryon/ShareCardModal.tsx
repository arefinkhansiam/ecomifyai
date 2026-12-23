import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Share2, X, Copy, Check, Film, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  SHARE_CARD_TEMPLATES,
  SHARE_TEMPLATE_CATEGORIES,
  type ShareCardTemplateSpec,
  type ShareTemplateCategory,
} from "@/lib/commerce/share-templates";

export type CardTemplate = string;

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  resultUrl: string;
  beforeUrl?: string | null;
  productName: string;
  brandName?: string | null;
  storeName?: string | null;
  storeLogoUrl?: string | null;
  isPaidMerchant?: boolean;
  showPrice?: boolean;
  price?: string | null;
  shareUrl: string;
  onCardCreated?: (template: string) => void;
}

export function ShareCardModal({
  open,
  onClose,
  resultUrl,
  beforeUrl,
  productName,
  brandName,
  storeName,
  storeLogoUrl,
  isPaidMerchant = false,
  showPrice = false,
  price,
  shareUrl,
  onCardCreated,
}: ShareCardModalProps) {
  const [activeTab, setActiveTab] = useState<"card" | "video">("card");
  const [categoryFilter, setCategoryFilter] = useState<"All" | ShareTemplateCategory>("All");
  const [template, setTemplate] = useState<ShareCardTemplateSpec>(SHARE_CARD_TEMPLATES[0]);
  const [keywordNote, setKeywordNote] = useState("");
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Before/After Video Generator state
  const [videoStyle, setVideoStyle] = useState<"wipe" | "side_by_side">("wipe");
  const [videoCaption, setVideoCaption] = useState("");
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const displayBrand = isPaidMerchant ? storeName || brandName || "Store" : "Easibie";
  const displayLogo = isPaidMerchant && storeLogoUrl ? storeLogoUrl : "/easibie-icon.svg";

  useEffect(() => {
    if (!open || activeTab !== "card") return;
    let cancelled = false;

    (async () => {
      try {
        const W = 900;
        const H = 1200;
        const canvas = canvasRef.current ?? document.createElement("canvas");
        canvasRef.current = canvas;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // 1. Background
        ctx.fillStyle = template.bg;
        ctx.fillRect(0, 0, W, H);

        // 2. Motif decorations
        if (template.motif === "grid_lines") {
          ctx.strokeStyle = template.accent + "22";
          ctx.lineWidth = 1;
          for (let x = 60; x < W; x += 60) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
          }
          for (let y = 60; y < H; y += 60) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }
        } else if (template.motif === "gold_rule") {
          ctx.strokeStyle = template.accent;
          ctx.lineWidth = 2;
          ctx.strokeRect(24, 24, W - 48, H - 48);
        } else if (template.motif === "floral_frame") {
          ctx.strokeStyle = template.accent + "55";
          ctx.lineWidth = 3;
          ctx.strokeRect(32, 32, W - 64, H - 64);
          ctx.fillStyle = template.accent + "22";
          ctx.beginPath(); ctx.arc(64, 64, 28, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(W - 64, H - 64, 34, 0, Math.PI * 2); ctx.fill();
        } else if (template.motif === "soft_dots") {
          ctx.fillStyle = template.accent + "25";
          for (let x = 48; x < W; x += 48) {
            for (let y = 48; y < H; y += 48) {
              ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
            }
          }
        }

        const loadImg = (src: string) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          });

        // Header with Brand Logo & Name
        try {
          const logoImg = await loadImg(displayLogo);
          ctx.drawImage(logoImg, 48, 42, 42, 42);
        } catch {}

        const titleFont =
          template.fontStyle === "serif"
            ? "Georgia, serif"
            : template.fontStyle === "mono"
              ? "monospace"
              : "Inter, system-ui, sans-serif";

        ctx.fillStyle = template.text;
        ctx.font = `700 24px ${titleFont}`;
        ctx.fillText(displayBrand, 102, 70);

        if (template.layout === "magazine_cover") {
          ctx.fillStyle = template.accent;
          ctx.font = `700 13px ${titleFont}`;
          ctx.fillText(`${template.category.toUpperCase()} EDITION`, W - 260, 68);
        }

        const afterImg = await loadImg(resultUrl);
        if (cancelled) return;

        // 3. Layout-specific image composition
        if (template.layout === "split_before_after" && beforeUrl) {
          const bImg = await loadImg(beforeUrl);
          if (cancelled) return;
          ctx.drawImage(bImg, 48, 114, 392, 760);
          ctx.drawImage(afterImg, 460, 114, 392, 760);
        } else if (template.layout === "arch_portrait") {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(72, 114, W - 144, 770, [360, 360, 24, 24]);
          ctx.clip();
          const s = Math.max((W - 144) / afterImg.naturalWidth, 770 / afterImg.naturalHeight);
          const dw = afterImg.naturalWidth * s;
          const dh = afterImg.naturalHeight * s;
          ctx.drawImage(afterImg, (W - dw) / 2, 114 + (770 - dh) / 2, dw, dh);
          ctx.restore();
        } else if (template.layout === "polaroid_card") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(72, 114, W - 144, 790);
          const s = Math.max((W - 192) / afterImg.naturalWidth, 720 / afterImg.naturalHeight);
          const dw = afterImg.naturalWidth * s;
          const dh = afterImg.naturalHeight * s;
          ctx.save();
          ctx.beginPath();
          ctx.rect(96, 138, W - 192, 720);
          ctx.clip();
          ctx.drawImage(afterImg, 96 + (W - 192 - dw) / 2, 138, dw, dh);
          ctx.restore();
        } else {
          const s = Math.min((W - 96) / afterImg.naturalWidth, 770 / afterImg.naturalHeight);
          const dw = afterImg.naturalWidth * s;
          const dh = afterImg.naturalHeight * s;
          ctx.drawImage(afterImg, (W - dw) / 2, 114 + (770 - dh) / 2, dw, dh);
        }

        // 4. Footer Card
        ctx.fillStyle = template.cardBg;
        ctx.fillRect(48, 924, W - 96, 224);
        ctx.strokeStyle = template.accent + "44";
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 924, W - 96, 224);

        ctx.fillStyle = template.text;
        ctx.font = `700 28px ${titleFont}`;
        const titleText = showPrice && price ? `${productName.slice(0, 28)} · ${price}` : productName.slice(0, 36);
        ctx.fillText(titleText, 78, 984);

        // Secondary keyword / note (small & subtle)
        if (keywordNote.trim()) {
          ctx.fillStyle = template.subtext;
          ctx.font = `400 16px ${titleFont}`;
          ctx.fillText(keywordNote.trim().slice(0, 52), 78, 1020);
        }

        ctx.fillStyle = template.subtext;
        ctx.font = `500 15px ${titleFont}`;
        ctx.fillText(
          isPaidMerchant ? `${displayBrand} · Virtual Try-On` : "Virtual Try-On · Powered by Easibie",
          78,
          1114,
        );

        // QR Code
        const qrDataUrl = await QRCode.toDataURL(shareUrl, {
          width: 150,
          margin: 1,
          color: { dark: "#09090B", light: "#FFFFFF" },
        });
        const qrImg = await loadImg(qrDataUrl);
        if (!cancelled) {
          ctx.drawImage(qrImg, W - 222, 958, 148, 148);
          setCardDataUrl(canvas.toDataURL("image/png"));
          onCardCreated?.(template.id);
        }
      } catch {
        if (!cancelled) setCardDataUrl(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    open,
    activeTab,
    template,
    keywordNote,
    resultUrl,
    beforeUrl,
    productName,
    displayBrand,
    displayLogo,
    isPaidMerchant,
    showPrice,
    price,
    shareUrl,
    onCardCreated,
  ]);

  const generateVideo = async () => {
    if (!beforeUrl || !resultUrl) {
      setVideoError("Both original photo and AI Try-On result are required for a Before & After video.");
      return;
    }
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
      setVideoError("Your browser does not support in-browser video recording. Download the image card instead.");
      return;
    }
    setVideoBusy(true);
    setVideoError(null);
    setVideoUrl(null);

    try {
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement>((res, rej) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => res(img);
          img.onerror = rej;
          img.src = src;
        });

      const [bImg, aImg] = await Promise.all([loadImg(beforeUrl), loadImg(resultUrl)]);
      const canvas = document.createElement("canvas");
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<string>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          resolve(URL.createObjectURL(blob));
        };
      });

      recorder.start();
      const totalFrames = 90; // 3 seconds at 30fps
      for (let f = 0; f <= totalFrames; f++) {
        const t = f / totalFrames;
        ctx.fillStyle = "#09090B";
        ctx.fillRect(0, 0, 720, 960);

        if (videoStyle === "side_by_side") {
          ctx.drawImage(bImg, 24, 90, 328, 720);
          ctx.drawImage(aImg, 368, 90, 328, 720);
        } else {
          ctx.drawImage(bImg, 0, 80, 720, 760);
          const revealX = Math.round(720 * Math.min(1, Math.max(0, (t - 0.15) / 0.7)));
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 80, revealX, 760);
          ctx.clip();
          ctx.drawImage(aImg, 0, 80, 720, 760);
          ctx.restore();
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(revealX - 2, 80, 4, 760);
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 22px Inter, system-ui, sans-serif";
        ctx.fillText(displayBrand, 24, 48);
        ctx.font = "600 20px Inter, system-ui, sans-serif";
        ctx.fillText(videoCaption.trim() || productName, 24, 895);
        ctx.font = "400 14px Inter, system-ui, sans-serif";
        ctx.fillStyle = "#A1A1AA";
        ctx.fillText("Before & After AI Try-On", 24, 926);

        await new Promise((r) => setTimeout(r, 33));
      }
      recorder.stop();
      const url = await done;
      setVideoUrl(url);
      onCardCreated?.("before_after_video");
    } catch (e: any) {
      setVideoError(e?.message || "Could not generate Before & After video.");
    } finally {
      setVideoBusy(false);
    }
  };

  if (!open) return null;

  const filteredTemplates =
    categoryFilter === "All"
      ? SHARE_CARD_TEMPLATES
      : SHARE_CARD_TEMPLATES.filter((t) => t.category === categoryFilter);

  const handleNativeShare = async () => {
    if (!navigator.share) {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard");
      return;
    }
    try {
      await navigator.share({
        title: `${productName} — AI Try-On`,
        text: `Check out ${productName} on ${displayBrand}`,
        url: shareUrl,
      });
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-[17px] font-semibold text-[#09090B] m-0">
              Share Card &amp; Before/After Video
            </h3>
            <p className="text-[12px] text-[#71717A] mt-0.5 m-0">
              {SHARE_CARD_TEMPLATES.length} fashion templates · Opt-in only
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setActiveTab("card")}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 font-medium ${
                  activeTab === "card" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                }`}
              >
                <ImageIcon size={13} /> Photo Card
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("video")}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 font-medium ${
                  activeTab === "video" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                }`}
              >
                <Film size={13} /> Before/After Video
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg border border-[#E4E4E7] p-1.5 text-[#52525B] hover:bg-[#FAFAFA]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {activeTab === "card" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 flex items-center justify-center min-h-[380px]">
              {cardDataUrl ? (
                <img
                  src={cardDataUrl}
                  alt="Shareable try-on card"
                  className="max-h-[440px] rounded-lg shadow-sm"
                />
              ) : (
                <span className="text-[12.5px] text-[#71717A]">Generating card…</span>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1.5">
                  Template Category ({filteredTemplates.length})
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5 max-h-24 overflow-y-auto">
                  {(["All", ...SHARE_TEMPLATE_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium border ${
                        categoryFilter === cat
                          ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                          : "border-[#E4E4E7] bg-white text-[#52525B]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-[11.5px] transition ${
                        template.id === tpl.id
                          ? "border-[#155EEF] bg-[#EEF4FF] font-semibold text-[#155EEF]"
                          : "border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <div className="truncate">{tpl.name}</div>
                      <div className="text-[10px] text-[#71717A]">{tpl.category}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#71717A] mb-1">
                  Small Keyword / Note (optional)
                </label>
                <input
                  value={keywordNote}
                  onChange={(e) => setKeywordNote(e.target.value)}
                  placeholder="e.g. Summer Look · Size M"
                  maxLength={50}
                  className="w-full rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-[12.5px]"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E4E4E7]">
                {cardDataUrl && (
                  <a
                    href={cardDataUrl}
                    download={`easibie-card-${template.id}.png`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1149C7]"
                  >
                    <Download size={14} /> Download Photo Card (PNG)
                  </a>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                  >
                    <Share2 size={13} /> Share
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Check out ${productName}: ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                  >
                    Facebook
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[12px] font-medium text-[#52525B]"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? "Link Copied" : "Copy Link for Instagram / Social"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#09090B] mb-1">
                    Transition Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ["wipe", "Animated Wipe Reveal"],
                        ["side_by_side", "Side-by-Side"],
                      ] as const
                    ).map(([st, lbl]) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setVideoStyle(st)}
                        className={`rounded-lg border px-3 py-2 text-[12px] font-medium ${
                          videoStyle === st
                            ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                            : "border-[#E4E4E7] bg-white text-[#52525B]"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#09090B] mb-1">
                    Short Video Caption (optional)
                  </label>
                  <input
                    value={videoCaption}
                    onChange={(e) => setVideoCaption(e.target.value)}
                    placeholder={productName}
                    maxLength={50}
                    className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[12.5px]"
                  />
                </div>
                <button
                  type="button"
                  disabled={videoBusy}
                  onClick={generateVideo}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                >
                  {videoBusy ? <Loader2 size={14} className="animate-spin" /> : <Film size={14} />}
                  {videoBusy ? "Rendering Video (3s)…" : "Generate Before & After Video"}
                </button>
                {videoError && (
                  <p className="text-[12px] text-red-600 m-0">{videoError}</p>
                )}
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 flex flex-col items-center justify-center min-h-[280px]">
                {videoUrl ? (
                  <div className="space-y-3 w-full text-center">
                    <video
                      src={videoUrl}
                      controls
                      autoPlay
                      loop
                      className="max-h-[320px] mx-auto rounded-lg border border-[#E4E4E7]"
                    />
                    <a
                      href={videoUrl}
                      download={`easibie-before-after.webm`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white"
                    >
                      <Download size={13} /> Download Video (.webm)
                    </a>
                  </div>
                ) : (
                  <p className="text-[12.5px] text-[#71717A] text-center m-0">
                    Click "Generate Before &amp; After Video" to render a 3-second transition video
                    from your original and AI Try-On photos.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
