import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Share2, X, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export type CardTemplate = "minimal" | "editorial" | "magazine" | "showcase" | "before_after";

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  resultUrl: string;
  beforeUrl?: string | null;
  productName: string;
  productImageUrl?: string | null;
  storeName?: string | null;
  shareUrl: string;
  onCardCreated?: (template: CardTemplate) => void;
}

export function ShareCardModal({
  open,
  onClose,
  resultUrl,
  beforeUrl,
  productName,
  storeName,
  shareUrl,
  onCardCreated,
}: ShareCardModalProps) {
  const [template, setTemplate] = useState<CardTemplate>("editorial");
  const [caption, setCaption] = useState("");
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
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

        // Background per template
        const dark = template === "editorial" || template === "magazine";
        ctx.fillStyle = dark ? "#09090B" : "#FAFAFA";
        ctx.fillRect(0, 0, W, H);

        // Header
        ctx.fillStyle = dark ? "#FFFFFF" : "#09090B";
        ctx.font = "600 22px Inter, system-ui, sans-serif";
        ctx.fillText(storeName || "Easibie Virtual Try-On", 48, 64);

        if (template === "magazine") {
          ctx.fillStyle = "#60A5FA";
          ctx.font = "700 14px Inter, system-ui, sans-serif";
          ctx.fillText("AI TRY-ON LOOKBOOK", 48, 92);
        }

        const loadImg = (src: string) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          });

        const afterImg = await loadImg(resultUrl);
        if (cancelled) return;

        if (template === "before_after" && beforeUrl) {
          const bImg = await loadImg(beforeUrl);
          if (cancelled) return;
          ctx.drawImage(bImg, 48, 120, 392, 760);
          ctx.drawImage(afterImg, 460, 120, 392, 760);
          ctx.fillStyle = "rgba(0,0,0,0.7)";
          ctx.fillRect(60, 134, 90, 30);
          ctx.fillRect(472, 134, 96, 30);
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "600 14px Inter, system-ui, sans-serif";
          ctx.fillText("BEFORE", 76, 154);
          ctx.fillText("AFTER (AI)", 484, 154);
        } else {
          const imgScale = Math.min((W - 96) / afterImg.naturalWidth, 780 / afterImg.naturalHeight);
          const dw = afterImg.naturalWidth * imgScale;
          const dh = afterImg.naturalHeight * imgScale;
          ctx.drawImage(afterImg, (W - dw) / 2, 120 + (780 - dh) / 2, dw, dh);
        }

        // Footer card
        ctx.fillStyle = dark ? "#18181B" : "#FFFFFF";
        ctx.fillRect(48, 928, W - 96, 224);
        ctx.strokeStyle = dark ? "#27272A" : "#E4E4E7";
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 928, W - 96, 224);

        ctx.fillStyle = dark ? "#FFFFFF" : "#09090B";
        ctx.font = "700 28px Inter, system-ui, sans-serif";
        ctx.fillText(productName.slice(0, 36), 80, 986);

        if (caption.trim()) {
          ctx.fillStyle = dark ? "#A1A1AA" : "#52525B";
          ctx.font = "400 20px Inter, system-ui, sans-serif";
          ctx.fillText(`"${caption.trim().slice(0, 52)}"`, 80, 1028);
        }

        ctx.fillStyle = "#71717A";
        ctx.font = "500 16px Inter, system-ui, sans-serif";
        ctx.fillText("AI-generated virtual try-on · Powered by Easibie", 80, 1118);

        // QR Code
        const qrDataUrl = await QRCode.toDataURL(shareUrl, {
          width: 160,
          margin: 1,
          color: { dark: "#09090B", light: "#FFFFFF" },
        });
        const qrImg = await loadImg(qrDataUrl);
        if (!cancelled) {
          ctx.drawImage(qrImg, W - 224, 960, 148, 148);
          setCardDataUrl(canvas.toDataURL("image/png"));
          onCardCreated?.(template);
        }
      } catch {
        if (!cancelled) setCardDataUrl(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, template, caption, resultUrl, beforeUrl, productName, storeName, shareUrl, onCardCreated]);

  if (!open) return null;

  const handleNativeShare = async () => {
    if (!navigator.share) {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard");
      return;
    }
    try {
      await navigator.share({
        title: `${productName} — AI Try-On`,
        text: caption || `Check out ${productName} on ${storeName || "Easibie"}`,
        url: shareUrl,
      });
    } catch {
      // Cancelled
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-[#27272A] bg-[#09090B] text-white overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <span className="text-[14px] font-semibold">Create Shareable Try-On Card</span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-white/10 bg-black flex items-center justify-center p-2">
            {cardDataUrl ? (
              <img src={cardDataUrl} alt="Shareable try-on card" className="max-h-[380px] w-auto rounded-lg" />
            ) : (
              <span className="text-[12px] text-slate-400 py-20">Rendering card…</span>
            )}
          </div>

          <div className="space-y-4 text-[12.5px]">
            <div>
              <div className="font-medium text-slate-300 mb-2">Template</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["minimal", "Minimal"],
                    ["editorial", "Editorial"],
                    ["magazine", "Magazine"],
                    ["showcase", "Showcase"],
                    ["before_after", "Before & After"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTemplate(key)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[12px] ${
                      template === key
                        ? "border-[#155EEF] bg-[#155EEF]/20 text-white font-semibold"
                        : "border-white/15 text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="font-medium text-slate-300">Optional Caption</span>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Loving this fit!"
                maxLength={60}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-slate-500"
              />
            </label>

            <p className="text-[11px] text-slate-400 m-0">
              Privacy: This card is generated locally in your browser and is never published automatically.
            </p>

            <div className="space-y-2 pt-2">
              {cardDataUrl && (
                <a
                  href={cardDataUrl}
                  download={`${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-card.png`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 font-semibold text-white hover:bg-[#1149C7]"
                >
                  <Download size={14} /> Download Card PNG
                </a>
              )}
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-2 font-medium text-white hover:bg-white/15"
              >
                <Share2 size={14} /> Share
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                  toast.success("Product link copied");
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 font-medium text-slate-300 hover:bg-white/5"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Link Copied" : "Copy Product Link"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
