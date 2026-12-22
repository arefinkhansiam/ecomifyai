import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import {
  getProductPipelineState,
  saveCalibration,
} from "@/lib/ar-pipeline.functions";
import { resolveCategory } from "@/lib/ar/runtime-adapter";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import type { ArCalibrationProfile, ArCategory, ClothingAnchorsNorm } from "@/lib/ar/types";
import {
  Sliders,
  CheckCircle2,
  RotateCcw,
  Save,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
} from "lucide-react";

const DEFAULT_CLOTHING_ANCHORS: ClothingAnchorsNorm = {
  leftShoulder: [0.28, 0.22],
  rightShoulder: [0.72, 0.22],
  leftHip: [0.3, 0.78],
  rightHip: [0.7, 0.78],
  fit: 1.06,
  garmentScale: 1,
  horizontalOffset: 0,
  verticalOffset: 0,
  rotation: 0,
  opacity: 1,
};

type AnchorPinKey = "leftShoulder" | "rightShoulder" | "leftHip" | "rightHip";

export const Route = createFileRoute("/_authenticated/dashboard/products/$id/calibrate")({
  component: CalibrationStudioPage,
});

function CalibrationStudioPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const fetchPipeline = useServerFn(getProductPipelineState);
  const saveCalFn = useServerFn(saveCalibration);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [imageSignedUrl, setImageSignedUrl] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"editor" | "live">("editor");
  const [calibrations, setCalibrations] = useState<any[]>([]);

  const [category, setCategory] = useState<ArCategory>("eyewear");
  const [anchorType, setAnchorType] = useState("noseBridge");

  // Shared 2D overlay calibration
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [depthOffset, setDepthOffset] = useState(0);
  const [scale2d, setScale2d] = useState(1);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [opacity, setOpacity] = useState(0.96);

  // Category-specific
  const [frameWidthMm, setFrameWidthMm] = useState("138");
  const [earringSide, setEarringSide] = useState<"both" | "left" | "right">("both");
  const [handSide, setHandSide] = useState<"any" | "left" | "right">("any");
  const [finger, setFinger] = useState<"index" | "middle" | "ring" | "pinky">("ring");
  const [ringSizeMm, setRingSizeMm] = useState("18");
  const [wristWidthMm, setWristWidthMm] = useState("60");
  const [necklaceLengthRatio, setNecklaceLengthRatio] = useState(0.14);
  const [necklaceWidthRatio, setNecklaceWidthRatio] = useState(0.52);

  // Furniture optional dimensions (for AI reference)
  const [dimW, setDimW] = useState("");
  const [dimH, setDimH] = useState("");
  const [dimD, setDimD] = useState("");

  // Clothing 4-point anchors
  const [clothingAnchors, setClothingAnchors] = useState<ClothingAnchorsNorm>(DEFAULT_CLOTHING_ANCHORS);
  const [activeAnchorPin, setActiveAnchorPin] = useState<AnchorPinKey>("leftShoulder");

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const state = await fetchPipeline({ data: { productId: id } });
      const p = state.product as any;
      setProduct(p);
      setCalibrations(state.calibrations);

      const resolved = resolveCategory((p.ar_customization as any)?.ar_meta?.category || p.ar_mode, p.ar_subtype);
      setCategory(resolved.category);
      setAnchorType(
        resolved.category === "eyewear"
          ? "noseBridge"
          : resolved.category === "jewellery"
            ? resolved.subtype === "ring"
              ? "ringFinger"
              : resolved.subtype === "watch" || resolved.subtype === "bracelet"
                ? "wrist"
                : resolved.subtype === "necklace"
                  ? "neck"
                  : "earLobe"
            : resolved.category === "furniture"
              ? "ai_room"
              : "torso",
      );

      const rawImg = p.processed_image_url || p.original_image_url;
      if (rawImg) {
        if (/^https?:\/\//i.test(rawImg)) setImageSignedUrl(rawImg);
        else {
          const { data: s } = await supabase.storage.from("product-images").createSignedUrl(rawImg, 3600);
          setImageSignedUrl(s?.signedUrl ?? null);
        }
      }

      const metaFallback = (p.ar_customization as any)?.ar_meta;
      const latestCal = (state.calibrations?.[0] as any) ?? (metaFallback ? {
        transform: metaFallback.transform,
        dimensions_cm: metaFallback.dimensionsCm,
        category_params: metaFallback.category_params,
      } : null);

      const cp = latestCal?.category_params ?? {};
      if (typeof cp.offsetX === "number") setOffsetX(cp.offsetX);
      if (typeof cp.offsetY === "number") setOffsetY(cp.offsetY);
      if (typeof cp.depthOffset === "number") setDepthOffset(cp.depthOffset);
      if (typeof cp.scale === "number") setScale2d(cp.scale);
      else if (latestCal?.transform?.scale2d) setScale2d(latestCal.transform.scale2d);
      if (typeof cp.rotationDeg === "number") setRotationDeg(cp.rotationDeg);
      if (typeof cp.opacity === "number") setOpacity(cp.opacity);

      if (cp.frameWidthMm) setFrameWidthMm(String(cp.frameWidthMm));
      if (cp.earringSide) setEarringSide(cp.earringSide);
      if (cp.handSide) setHandSide(cp.handSide);
      if (cp.finger) setFinger(cp.finger);
      if (cp.ringSizeMm) setRingSizeMm(String(cp.ringSizeMm));
      if (cp.wristWidthMm) setWristWidthMm(String(cp.wristWidthMm));
      if (typeof cp.necklaceLengthRatio === "number") setNecklaceLengthRatio(cp.necklaceLengthRatio);
      if (typeof cp.necklaceWidthRatio === "number") setNecklaceWidthRatio(cp.necklaceWidthRatio);

      if (latestCal?.dimensions_cm) {
        if (latestCal.dimensions_cm.width) setDimW(String(latestCal.dimensions_cm.width));
        if (latestCal.dimensions_cm.height) setDimH(String(latestCal.dimensions_cm.height));
        if (latestCal.dimensions_cm.depth) setDimD(String(latestCal.dimensions_cm.depth));
      }

      const savedAnchors = cp.clothingAnchors ?? metaFallback?.clothingAnchors;
      if (savedAnchors && savedAnchors.leftShoulder && savedAnchors.rightShoulder && savedAnchors.leftHip && savedAnchors.rightHip) {
        setClothingAnchors({ ...DEFAULT_CLOTHING_ANCHORS, ...savedAnchors });
      } else {
        setClothingAnchors(DEFAULT_CLOTHING_ANCHORS);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to load calibration studio");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id]);

  const buildCategoryParams = (): Record<string, unknown> => {
    if (category === "eyewear") {
      return {
        frameWidthMm: Number(frameWidthMm) || 138,
        offsetX,
        offsetY,
        depthOffset,
        scale: scale2d,
        rotationDeg,
        opacity,
      };
    }
    if (category === "jewellery") {
      return {
        earringSide,
        handSide,
        finger,
        ringSizeMm: Number(ringSizeMm) || 18,
        wristWidthMm: Number(wristWidthMm) || 60,
        necklaceLengthRatio,
        necklaceWidthRatio,
        offsetX,
        offsetY,
        scale: scale2d,
        rotationDeg,
        opacity,
      };
    }
    if (category === "clothing") {
      return { clothingAnchors };
    }
    return {};
  };

  const handleSave = async (publish: boolean) => {
    setSaving(true);
    try {
      await saveCalFn({
        data: {
          productId: id,
          category,
          subtype: product?.ar_subtype ?? null,
          anchorType,
          transform: {
            position: [offsetX, offsetY, depthOffset],
            rotation: [0, 0, rotationDeg],
            scale: [scale2d, scale2d, 1],
            offset2d: [offsetX, offsetY],
            scale2d,
          },
          dimensionsCm: {
            width: dimW ? Number(dimW) : undefined,
            height: dimH ? Number(dimH) : undefined,
            depth: dimD ? Number(dimD) : undefined,
          },
          categoryParams: buildCategoryParams(),
          publish,
        },
      });
      toast.success(publish ? "2D calibration saved & published" : "Draft calibration saved");
      load();
    } catch (e: any) {
      toast.error(e?.message || "Could not save calibration");
    } finally {
      setSaving(false);
    }
  };

  const draftCalibration: ArCalibrationProfile = {
    productId: id,
    category,
    subtype: product?.ar_subtype,
    anchorType,
    transform: {
      position: [offsetX, offsetY, depthOffset],
      rotation: [0, 0, rotationDeg],
      scale: [scale2d, scale2d, 1],
      offset2d: [offsetX, offsetY],
      scale2d,
    },
    dimensionsCm: {
      width: dimW ? Number(dimW) : undefined,
      height: dimH ? Number(dimH) : undefined,
      depth: dimD ? Number(dimD) : undefined,
    },
    eyewear: category === "eyewear" ? (buildCategoryParams() as any) : undefined,
    jewellery: category === "jewellery" ? (buildCategoryParams() as any) : undefined,
    clothingAnchors: category === "clothing" ? clothingAnchors : undefined,
    status: "draft",
    versionNumber: 1,
  };

  return (
    <DashboardShell title="2D Calibration Studio">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/products"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EBF0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#111111]"
          >
            <ArrowLeft size={14} /> Back
          </Link>
          <div>
            <h1 className="text-[20px] font-semibold text-[#111111] m-0">
              {product?.product_name || "2D Calibration Studio"}
            </h1>
            <p className="text-[12px] text-[#595959] m-0">
              Category: <span className="font-semibold">{category}</span>
              {product?.ar_subtype ? ` · ${product.ar_subtype}` : ""} · Saved calibrations: {calibrations.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EBF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#111111] hover:bg-[#F6F7F9]"
          >
            <Save size={14} /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1149C7]"
          >
            <CheckCircle2 size={14} /> Save & Publish
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white border border-[#E8EBF0] p-10 text-center text-[13px] text-[#595959]">
          Loading product calibration…
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Visual 2D Anchor Editor / Live Camera Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-lg bg-[#F6F7F9] p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("editor")}
                    className={`rounded-md px-3 py-1.5 text-[12px] font-medium ${
                      previewTab === "editor" ? "bg-white text-[#111111] shadow-sm" : "text-[#595959]"
                    }`}
                  >
                    2D Overlay & Anchors
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("live")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium ${
                      previewTab === "live" ? "bg-white text-[#111111] shadow-sm" : "text-[#595959]"
                    }`}
                  >
                    <Camera size={13} /> Test Live Camera
                  </button>
                </div>
                <span className="text-[11px] text-[#595959]">
                  {category === "furniture" ? "AI Photo Try-On Only" : "2D Landmark Tracking"}
                </span>
              </div>

              {previewTab === "live" ? (
                <div className="h-[520px] rounded-xl overflow-hidden border border-[#E8EBF0]">
                  <CustomerTryOnRuntime
                    productId={id}
                    productName={product?.product_name || "Product"}
                    arMode={category}
                    arSubtype={product?.ar_subtype}
                    imageUrl={imageSignedUrl}
                    overlayUrl={imageSignedUrl}
                    debugOverlay
                    calibration={draftCalibration}
                  />
                </div>
              ) : category === "clothing" && imageSignedUrl ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { key: "leftShoulder", label: "Left Shoulder", color: "#2563EB" },
                          { key: "rightShoulder", label: "Right Shoulder", color: "#7C3AED" },
                          { key: "leftHip", label: "Left Hip", color: "#059669" },
                          { key: "rightHip", label: "Right Hip", color: "#D97706" },
                        ] as const
                      ).map((pin) => (
                        <button
                          key={pin.key}
                          type="button"
                          onClick={() => setActiveAnchorPin(pin.key)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border ${
                            activeAnchorPin === pin.key
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E8EBF0] bg-white text-[#595959]"
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full" style={{ background: pin.color }} />
                          {pin.label}
                        </button>
                      ))}
                    </div>
                    <span className="text-[11px] text-[#595959]">
                      Click image to place <strong className="text-[#111111]">{activeAnchorPin}</strong>
                    </span>
                  </div>

                  <div
                    className="relative mx-auto w-full max-w-[420px] aspect-square rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] overflow-hidden cursor-crosshair select-none"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const nx = Math.max(0, Math.min(1, Number(((e.clientX - rect.left) / rect.width).toFixed(3))));
                      const ny = Math.max(0, Math.min(1, Number(((e.clientY - rect.top) / rect.height).toFixed(3))));
                      setClothingAnchors((prev) => ({
                        ...prev,
                        [activeAnchorPin]: [nx, ny],
                      }));
                    }}
                  >
                    <img
                      src={imageSignedUrl}
                      alt={product?.product_name || "Garment preview"}
                      className="h-full w-full object-contain pointer-events-none"
                      style={{ opacity: clothingAnchors.opacity ?? 1 }}
                    />
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full pointer-events-none"
                    >
                      <polygon
                        points={`${clothingAnchors.leftShoulder[0] * 100},${clothingAnchors.leftShoulder[1] * 100} ${clothingAnchors.rightShoulder[0] * 100},${clothingAnchors.rightShoulder[1] * 100} ${clothingAnchors.rightHip[0] * 100},${clothingAnchors.rightHip[1] * 100} ${clothingAnchors.leftHip[0] * 100},${clothingAnchors.leftHip[1] * 100}`}
                        fill="rgba(21, 94, 239, 0.12)"
                        stroke="#155EEF"
                        strokeWidth="0.6"
                        strokeDasharray="1.5 1.5"
                      />
                    </svg>
                    {(
                      [
                        { key: "leftShoulder", label: "LS", color: "#2563EB" },
                        { key: "rightShoulder", label: "RS", color: "#7C3AED" },
                        { key: "leftHip", label: "LH", color: "#059669" },
                        { key: "rightHip", label: "RH", color: "#D97706" },
                      ] as const
                    ).map((pin) => {
                      const [px, py] = clothingAnchors[pin.key];
                      const isActive = activeAnchorPin === pin.key;
                      return (
                        <div
                          key={pin.key}
                          style={{ left: `${px * 100}%`, top: `${py * 100}%`, background: pin.color }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full border-2 border-white text-[9px] font-bold text-white flex items-center justify-center shadow pointer-events-none ${
                            isActive ? "ring-2 ring-[#155EEF] scale-110" : ""
                          }`}
                        >
                          {pin.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : imageSignedUrl ? (
                <div className="relative mx-auto w-full max-w-[420px] aspect-square rounded-xl border border-[#E8EBF0] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] overflow-hidden flex items-center justify-center p-6">
                  <img
                    src={imageSignedUrl}
                    alt={product?.product_name || "2D product overlay"}
                    className="max-h-full max-w-full object-contain transition-transform"
                    style={{
                      transform: `translate(${offsetX * 160}px, ${offsetY * 160}px) scale(${scale2d}) rotate(${rotationDeg}deg)`,
                      opacity,
                    }}
                  />
                </div>
              ) : (
                <div className="h-[320px] rounded-xl border border-dashed border-[#CBD5E1] bg-[#F6F7F9] flex flex-col items-center justify-center p-6 text-center">
                  <ImageIcon size={28} className="text-[#595959]" />
                  <p className="mt-2 text-[13px] font-medium text-[#111111]">No product image uploaded</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Category-Specific 2D Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-5 space-y-4">
              <h3 className="text-[15px] font-semibold text-[#111111] m-0 flex items-center gap-2">
                <Sliders size={16} className="text-[#155EEF]" /> 2D Alignment & Calibration
              </h3>

              {(category === "eyewear" || category === "jewellery") && (
                <>
                  {category === "eyewear" && (
                    <label className="block text-[12px] text-[#595959]">
                      Frame Width (mm)
                      <input
                        type="number"
                        value={frameWidthMm}
                        onChange={(e) => setFrameWidthMm(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                      />
                    </label>
                  )}

                  {category === "jewellery" && (
                    <div className="grid grid-cols-2 gap-3">
                      {product?.ar_subtype === "earrings" && (
                        <label className="col-span-2 text-[12px] text-[#595959]">
                          Ear Side
                          <select
                            value={earringSide}
                            onChange={(e) => setEarringSide(e.target.value as any)}
                            className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                          >
                            <option value="both">Both Ears</option>
                            <option value="left">Left Ear</option>
                            <option value="right">Right Ear</option>
                          </select>
                        </label>
                      )}

                      {(product?.ar_subtype === "ring" ||
                        product?.ar_subtype === "watch" ||
                        product?.ar_subtype === "bracelet") && (
                        <label className="text-[12px] text-[#595959]">
                          Hand Preference
                          <select
                            value={handSide}
                            onChange={(e) => setHandSide(e.target.value as any)}
                            className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                          >
                            <option value="any">Auto / Any Hand</option>
                            <option value="left">Left Hand</option>
                            <option value="right">Right Hand</option>
                          </select>
                        </label>
                      )}

                      {product?.ar_subtype === "ring" && (
                        <>
                          <label className="text-[12px] text-[#595959]">
                            Target Finger
                            <select
                              value={finger}
                              onChange={(e) => setFinger(e.target.value as any)}
                              className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                            >
                              <option value="index">Index</option>
                              <option value="middle">Middle</option>
                              <option value="ring">Ring</option>
                              <option value="pinky">Pinky</option>
                            </select>
                          </label>
                          <label className="col-span-2 text-[12px] text-[#595959]">
                            Ring Width / Diameter (mm)
                            <input
                              type="number"
                              value={ringSizeMm}
                              onChange={(e) => setRingSizeMm(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                            />
                          </label>
                        </>
                      )}

                      {(product?.ar_subtype === "watch" || product?.ar_subtype === "bracelet") && (
                        <label className="text-[12px] text-[#595959]">
                          Wrist Width (mm)
                          <input
                            type="number"
                            value={wristWidthMm}
                            onChange={(e) => setWristWidthMm(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                          />
                        </label>
                      )}

                      {product?.ar_subtype === "necklace" && (
                        <>
                          <label className="text-[12px] text-[#595959]">
                            Necklace Length ({necklaceLengthRatio.toFixed(2)})
                            <input
                              type="range"
                              min="0.04"
                              max="0.4"
                              step="0.01"
                              value={necklaceLengthRatio}
                              onChange={(e) => setNecklaceLengthRatio(Number(e.target.value))}
                              className="w-full mt-1"
                            />
                          </label>
                          <label className="text-[12px] text-[#595959]">
                            Necklace Width ({necklaceWidthRatio.toFixed(2)})
                            <input
                              type="range"
                              min="0.25"
                              max="0.9"
                              step="0.02"
                              value={necklaceWidthRatio}
                              onChange={(e) => setNecklaceWidthRatio(Number(e.target.value))}
                              className="w-full mt-1"
                            />
                          </label>
                        </>
                      )}
                    </div>
                  )}

                  <label className="block text-[12px] text-[#595959]">
                    Scale ({scale2d.toFixed(2)}×)
                    <input
                      type="range"
                      min="0.4"
                      max="2.2"
                      step="0.02"
                      value={scale2d}
                      onChange={(e) => setScale2d(Number(e.target.value))}
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Horizontal Offset ({(offsetX * 100).toFixed(0)}%)
                    <input
                      type="range"
                      min="-0.3"
                      max="0.3"
                      step="0.01"
                      value={offsetX}
                      onChange={(e) => setOffsetX(Number(e.target.value))}
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Vertical Offset ({(offsetY * 100).toFixed(0)}%)
                    <input
                      type="range"
                      min="-0.3"
                      max="0.3"
                      step="0.01"
                      value={offsetY}
                      onChange={(e) => setOffsetY(Number(e.target.value))}
                      className="w-full mt-1"
                    />
                  </label>

                  {category === "eyewear" && (
                    <label className="block text-[12px] text-[#595959]">
                      Bridge Depth Offset ({(depthOffset * 100).toFixed(0)}%)
                      <input
                        type="range"
                        min="-0.2"
                        max="0.2"
                        step="0.01"
                        value={depthOffset}
                        onChange={(e) => setDepthOffset(Number(e.target.value))}
                        className="w-full mt-1"
                      />
                    </label>
                  )}

                  <label className="block text-[12px] text-[#595959]">
                    Rotation ({rotationDeg}°)
                    <input
                      type="range"
                      min="-30"
                      max="30"
                      step="1"
                      value={rotationDeg}
                      onChange={(e) => setRotationDeg(Number(e.target.value))}
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Overlay Opacity ({Math.round(opacity * 100)}%)
                    <input
                      type="range"
                      min="0.3"
                      max="1"
                      step="0.02"
                      value={opacity}
                      onChange={(e) => setOpacity(Number(e.target.value))}
                      className="w-full mt-1"
                    />
                  </label>
                </>
              )}

              {category === "clothing" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#111111]">2D Garment Warp Calibration</span>
                    <button
                      type="button"
                      onClick={() => setClothingAnchors(DEFAULT_CLOTHING_ANCHORS)}
                      className="inline-flex items-center gap-1 rounded border border-[#E8EBF0] px-2 py-0.5 text-[11px] font-medium text-[#595959] hover:bg-[#F6F7F9]"
                    >
                      <RotateCcw size={11} /> Reset Anchors
                    </button>
                  </div>

                  <label className="block text-[12px] text-[#595959]">
                    Garment Scale ({(clothingAnchors.garmentScale ?? 1).toFixed(2)}×)
                    <input
                      type="range"
                      min="0.5"
                      max="1.8"
                      step="0.02"
                      value={clothingAnchors.garmentScale ?? 1}
                      onChange={(e) =>
                        setClothingAnchors((prev) => ({ ...prev, garmentScale: Number(e.target.value) }))
                      }
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Horizontal Offset ({((clothingAnchors.horizontalOffset ?? 0) * 100).toFixed(0)}%)
                    <input
                      type="range"
                      min="-0.25"
                      max="0.25"
                      step="0.01"
                      value={clothingAnchors.horizontalOffset ?? 0}
                      onChange={(e) =>
                        setClothingAnchors((prev) => ({ ...prev, horizontalOffset: Number(e.target.value) }))
                      }
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Vertical Offset ({((clothingAnchors.verticalOffset ?? 0) * 100).toFixed(0)}%)
                    <input
                      type="range"
                      min="-0.25"
                      max="0.25"
                      step="0.01"
                      value={clothingAnchors.verticalOffset ?? 0}
                      onChange={(e) =>
                        setClothingAnchors((prev) => ({ ...prev, verticalOffset: Number(e.target.value) }))
                      }
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Rotation ({clothingAnchors.rotation ?? 0}°)
                    <input
                      type="range"
                      min="-25"
                      max="25"
                      step="1"
                      value={clothingAnchors.rotation ?? 0}
                      onChange={(e) =>
                        setClothingAnchors((prev) => ({ ...prev, rotation: Number(e.target.value) }))
                      }
                      className="w-full mt-1"
                    />
                  </label>

                  <label className="block text-[12px] text-[#595959]">
                    Opacity ({Math.round((clothingAnchors.opacity ?? 1) * 100)}%)
                    <input
                      type="range"
                      min="0.3"
                      max="1"
                      step="0.02"
                      value={clothingAnchors.opacity ?? 1}
                      onChange={(e) =>
                        setClothingAnchors((prev) => ({ ...prev, opacity: Number(e.target.value) }))
                      }
                      className="w-full mt-1"
                    />
                  </label>
                </div>
              )}

              {category === "furniture" && (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#595959] m-0">
                    Furniture uses <strong>AI Photo Try-On</strong> (customers upload a room photo and AI places the product realistically). Optional dimensions help guide scale:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-[11px] text-[#595959]">
                      Width (cm)
                      <input
                        type="number"
                        value={dimW}
                        onChange={(e) => setDimW(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] text-[#111111]"
                      />
                    </label>
                    <label className="text-[11px] text-[#595959]">
                      Height (cm)
                      <input
                        type="number"
                        value={dimH}
                        onChange={(e) => setDimH(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] text-[#111111]"
                      />
                    </label>
                    <label className="text-[11px] text-[#595959]">
                      Depth (cm)
                      <input
                        type="number"
                        value={dimD}
                        onChange={(e) => setDimD(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] text-[#111111]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
