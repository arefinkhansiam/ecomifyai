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
  rollbackAssetVersion,
  createProcessingJob,
} from "@/lib/ar-pipeline.functions";
import { resolveCategory } from "@/lib/ar/runtime-adapter";
import { ModelEditor3D } from "@/components/ar/ModelEditor3D";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import type { ArCategory, ClothingAnchorsNorm } from "@/lib/ar/types";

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
};

type AnchorPinKey = "leftShoulder" | "rightShoulder" | "leftHip" | "rightHip";
import {
  Sliders,
  Box,
  CheckCircle2,
  RotateCcw,
  Save,
  ArrowLeft,
  Cpu,
  AlertCircle,
  Camera,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/products/$id/calibrate")({
  component: CalibrationStudioPage,
});

function CalibrationStudioPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const fetchPipeline = useServerFn(getProductPipelineState);
  const saveCalFn = useServerFn(saveCalibration);
  const rollbackFn = useServerFn(rollbackAssetVersion);
  const createJobFn = useServerFn(createProcessingJob);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [glbSignedUrl, setGlbSignedUrl] = useState<string | null>(null);
  const [imageSignedUrl, setImageSignedUrl] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"editor" | "live">("editor");
  const [jobs, setJobs] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [calibrations, setCalibrations] = useState<any[]>([]);
  const [gpuConfigured, setGpuConfigured] = useState(false);

  const [category, setCategory] = useState<ArCategory>("eyewear");
  const [anchorType, setAnchorType] = useState("noseBridge");
  const [pos, setPos] = useState<[number, number, number]>([0, 0, 0]);
  const [rot, setRot] = useState<[number, number, number]>([0, 0, 0]);
  const [scaleUniform, setScaleUniform] = useState(1);
  const [scale2d, setScale2d] = useState(1.25);
  const [dimW, setDimW] = useState("");
  const [dimH, setDimH] = useState("");
  const [dimD, setDimD] = useState("");
  const [frameWidthMm, setFrameWidthMm] = useState("138");
  const [ringSizeMm, setRingSizeMm] = useState("18");
  const [finger, setFinger] = useState<"index" | "middle" | "ring" | "pinky">("ring");
  const [clothingAnchors, setClothingAnchors] = useState<ClothingAnchorsNorm>(DEFAULT_CLOTHING_ANCHORS);
  const [activeAnchorPin, setActiveAnchorPin] = useState<AnchorPinKey>("leftShoulder");
  const [modelStats, setModelStats] = useState<{
    triangles: number;
    meshes: number;
    materials: number;
    materialNames?: string[];
    bounds?: [number, number, number];
  } | null>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const state = await fetchPipeline({ data: { productId: id } });
      const p = state.product as any;
      setProduct(p);
      setJobs(state.jobs);
      setVersions(state.versions);
      setCalibrations(state.calibrations);
      setGpuConfigured(state.gpuWorkerConfigured);

      const resolved = resolveCategory((p.ar_customization as any)?.ar_meta?.category || p.ar_mode, p.ar_subtype);
      setCategory(resolved.category);
      setAnchorType(
        resolved.category === "eyewear"
          ? "noseBridge"
          : resolved.category === "jewellery"
            ? resolved.subtype === "ring"
              ? "ringFinger"
              : "earLobe"
            : resolved.category === "furniture"
              ? "floorPlane"
              : "torso",
      );

      if (p.glb_url) {
        if (/^https?:\/\//i.test(p.glb_url)) setGlbSignedUrl(p.glb_url);
        else {
          const { data: s } = await supabase.storage.from("product-images").createSignedUrl(p.glb_url, 3600);
          setGlbSignedUrl(s?.signedUrl ?? null);
        }
      }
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
      if (latestCal?.transform) {
        setPos(latestCal.transform.position ?? [0, 0, 0]);
        setRot(latestCal.transform.rotation ?? [0, 0, 0]);
        setScaleUniform(latestCal.transform.scale?.[0] ?? 1);
        if (latestCal.transform.scale2d) setScale2d(latestCal.transform.scale2d);
      }
      if (latestCal?.dimensions_cm) {
        if (latestCal.dimensions_cm.width) setDimW(String(latestCal.dimensions_cm.width));
        if (latestCal.dimensions_cm.height) setDimH(String(latestCal.dimensions_cm.height));
        if (latestCal.dimensions_cm.depth) setDimD(String(latestCal.dimensions_cm.depth));
        if (latestCal.dimensions_cm.frameWidthMm) setFrameWidthMm(String(latestCal.dimensions_cm.frameWidthMm));
        if (latestCal.dimensions_cm.ringSizeMm) setRingSizeMm(String(latestCal.dimensions_cm.ringSizeMm));
        if (latestCal.dimensions_cm.finger) setFinger(latestCal.dimensions_cm.finger);
      }
      if (latestCal?.category_params) {
        if (latestCal.category_params.frameWidthMm) setFrameWidthMm(String(latestCal.category_params.frameWidthMm));
        if (latestCal.category_params.ringSizeMm) setRingSizeMm(String(latestCal.category_params.ringSizeMm));
        if (latestCal.category_params.finger) setFinger(latestCal.category_params.finger);
      }
      const savedAnchors = latestCal?.category_params?.clothingAnchors ?? metaFallback?.clothingAnchors;
      if (savedAnchors && savedAnchors.leftShoulder && savedAnchors.rightShoulder && savedAnchors.leftHip && savedAnchors.rightHip) {
        setClothingAnchors({
          ...DEFAULT_CLOTHING_ANCHORS,
          ...savedAnchors,
        });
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
            position: pos,
            rotation: rot,
            scale: [scaleUniform, scaleUniform, scaleUniform],
            scale2d,
          },
          dimensionsCm: {
            width: dimW ? Number(dimW) : undefined,
            height: dimH ? Number(dimH) : undefined,
            depth: dimD ? Number(dimD) : undefined,
          },
          categoryParams:
            category === "eyewear"
              ? { frameWidthMm: Number(frameWidthMm) || 138 }
              : category === "jewellery"
                ? { ringSizeMm: Number(ringSizeMm) || 18, finger }
                : category === "clothing"
                  ? { clothingAnchors }
                  : {},
          publish,
        },
      });
      toast.success(publish ? "Calibration saved & published" : "Draft calibration saved");
      load();
    } catch (e: any) {
      toast.error(e?.message || "Could not save calibration");
    } finally {
      setSaving(false);
    }
  };

  const triggerGpuJob = async (jobType: "bg_removal" | "3d_reconstruction") => {
    try {
      const res = await createJobFn({
        data: {
          productId: id,
          category,
          jobType,
          idempotencyKey: `${id}:${jobType}:${Date.now()}`,
        },
      });
      if (res.blocked) {
        toast.warning("GPU worker is not configured (GPU_WORKER_URL missing). Recorded failed job state.");
      } else {
        toast.success(`Queued ${jobType} job`);
      }
      load();
    } catch (e: any) {
      toast.error(e?.message || "Job creation failed");
    }
  };

  return (
    <DashboardShell title="AR Calibration & 3D Studio">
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
              {product?.product_name || "AR Calibration Studio"}
            </h1>
            <p className="text-[12px] text-[#595959] m-0">
              Category: <span className="font-semibold">{category}</span> · Calibrations:{" "}
              {calibrations.length} · Asset versions: {versions.length}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EBF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#111111]"
          >
            <Save size={14} /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-medium text-white"
          >
            <CheckCircle2 size={14} /> Save & Publish
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white border border-[#E8EBF0] p-12 text-center text-[13px] text-[#595959]">
          Loading calibration workspace…
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5">
          {/* Left: 3D Asset Editor / Viewport & Version History */}
          <div className="space-y-5">
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("editor")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      previewTab === "editor"
                        ? "bg-[#155EEF] text-white"
                        : "bg-[#F6F7F9] text-[#595959] hover:text-[#111111]"
                    }`}
                  >
                    <Box size={14} /> 3D Model Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("live")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      previewTab === "live"
                        ? "bg-[#155EEF] text-white"
                        : "bg-[#F6F7F9] text-[#595959] hover:text-[#111111]"
                    }`}
                  >
                    <Camera size={14} /> Test Live Camera
                  </button>
                </div>
                {modelStats && previewTab === "editor" && (
                  <span className="text-[11px] text-[#595959]">
                    {modelStats.meshes} mesh · {modelStats.triangles.toLocaleString()} tris ·{" "}
                    {modelStats.materials} mat
                    {modelStats.bounds ? ` · Bounds ${modelStats.bounds.join("×")}` : ""}
                  </span>
                )}
              </div>

              {previewTab === "live" ? (
                <div className="rounded-xl overflow-hidden border border-[#E8EBF0]">
                  <CustomerTryOnRuntime
                    productId={id}
                    productName={product?.product_name ?? "Product"}
                    arMode={category}
                    arSubtype={product?.ar_subtype}
                    imageUrl={imageSignedUrl}
                    glbUrl={glbSignedUrl}
                    usdzUrl={product?.usdz_url}
                    debugOverlay
                    calibration={{
                      productId: id,
                      category,
                      anchorType,
                      transform: {
                        position: pos,
                        rotation: rot,
                        scale: [scaleUniform, scaleUniform, scaleUniform],
                        scale2d,
                      },
                      dimensionsCm: {
                        width: dimW ? Number(dimW) : undefined,
                        height: dimH ? Number(dimH) : undefined,
                        depth: dimD ? Number(dimD) : undefined,
                      },
                      eyewear: category === "eyewear" && frameWidthMm ? { frameWidthMm: Number(frameWidthMm) } : undefined,
                      jewellery:
                        category === "jewellery"
                          ? { ringSizeMm: ringSizeMm ? Number(ringSizeMm) : undefined, finger }
                          : undefined,
                      clothingAnchors: category === "clothing" ? clothingAnchors : undefined,
                      status: "draft",
                      versionNumber: 1,
                    }}
                  />
                </div>
              ) : category === "clothing" && imageSignedUrl && !glbSignedUrl ? (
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
                          style={{
                            left: `${px * 100}%`,
                            top: `${py * 100}%`,
                            background: pin.color,
                          }}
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
              ) : glbSignedUrl ? (
                <div className="space-y-3">
                  <ModelEditor3D
                    glbUrl={glbSignedUrl}
                    position={pos}
                    rotationDeg={rot}
                    scale={[scaleUniform, scaleUniform, scaleUniform]}
                    onInspected={setModelStats}
                  />
                  {modelStats?.materialNames && modelStats.materialNames.length > 0 && (
                    <div className="text-[11px] text-[#595959] flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[#111111]">Materials:</span>
                      {modelStats.materialNames.map((mName, idx) => (
                        <span key={`${mName}-${idx}`} className="rounded bg-[#F6F7F9] px-2 py-0.5 border border-[#E8EBF0]">
                          {mName}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[260px] rounded-xl border border-dashed border-[#CBD5E1] bg-[#F6F7F9] flex flex-col items-center justify-center p-6 text-center">
                  <Box size={28} className="text-[#595959]" />
                  <p className="mt-2 text-[13px] font-medium text-[#111111]">
                    No 3D GLB model attached to this product
                  </p>
                  <p className="mt-1 text-[12px] text-[#595959] max-w-sm">
                    2D transparent PNG overlays work without a GLB. Switch to "Test Live Camera" to verify 2D tracking, or upload a `.glb` file.
                  </p>
                </div>
              )}
            </div>

            {/* Asset Version History & Rollback */}
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-5">
              <h3 className="text-[15px] font-semibold text-[#111111] m-0 mb-3">
                Asset Versions & Rollback
              </h3>
              {versions.length === 0 ? (
                <p className="text-[13px] text-[#595959]">No versioned assets recorded yet.</p>
              ) : (
                <div className="divide-y divide-[#E8EBF0]">
                  {versions.map((v: any) => (
                    <div key={v.id} className="py-2.5 flex items-center justify-between gap-3 text-[12px]">
                      <div>
                        <span className="font-semibold text-[#111111]">
                          v{v.version_number} · {v.asset_type}
                        </span>
                        <span className="ml-2 text-[#595959]">
                          Score: {v.quality_score}/100 · {v.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await rollbackFn({ data: { productId: id, versionId: v.id } });
                          toast.success(`Restored version v${v.version_number}`);
                          load();
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#E8EBF0] px-2.5 py-1 text-[11px] font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <RotateCcw size={11} /> Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Category-Specific Calibration Controls & Processing Jobs */}
          <div className="space-y-5">
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-5 space-y-4">
              <h3 className="text-[15px] font-semibold text-[#111111] m-0 flex items-center gap-2">
                <Sliders size={16} className="text-[#155EEF]" /> Transform & Scale Calibration
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {(["X", "Y", "Z"] as const).map((axis, i) => (
                  <label key={axis} className="text-[11px] text-[#595959]">
                    Pos {axis}
                    <input
                      type="number"
                      step="0.05"
                      value={pos[i]}
                      onChange={(e) => {
                        const next: [number, number, number] = [...pos] as any;
                        next[i] = Number(e.target.value) || 0;
                        setPos(next);
                      }}
                      className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] text-[#111111]"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(["X", "Y", "Z"] as const).map((axis, i) => (
                  <label key={axis} className="text-[11px] text-[#595959]">
                    Rot {axis}°
                    <input
                      type="number"
                      step="1"
                      value={rot[i]}
                      onChange={(e) => {
                        const next: [number, number, number] = [...rot] as any;
                        next[i] = Number(e.target.value) || 0;
                        setRot(next);
                      }}
                      className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] text-[#111111]"
                    />
                  </label>
                ))}
              </div>

              <label className="block text-[12px] text-[#595959]">
                3D Scale ({scaleUniform.toFixed(2)}×)
                <input
                  type="range"
                  min="0.2"
                  max="3"
                  step="0.05"
                  value={scaleUniform}
                  onChange={(e) => setScaleUniform(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>

              <label className="block text-[12px] text-[#595959]">
                2D Overlay Scale ({scale2d.toFixed(2)}×)
                <input
                  type="range"
                  min="0.3"
                  max="2.5"
                  step="0.05"
                  value={scale2d}
                  onChange={(e) => setScale2d(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>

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
                  <label className="text-[12px] text-[#595959]">
                    Ring Diameter (mm)
                    <input
                      type="number"
                      value={ringSizeMm}
                      onChange={(e) => setRingSizeMm(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E8EBF0] px-3 py-2 text-[13px] text-[#111111]"
                    />
                  </label>
                </div>
              )}

              {category === "clothing" && (
                <div className="space-y-3 border-t border-[#E8EBF0] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#111111]">
                      Mode A: 2D Garment Warp Anchors
                    </span>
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
                </div>
              )}

              {category === "furniture" && (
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
              )}
            </div>

            {/* Background Processing Queue */}
            <div className="rounded-xl bg-white border border-[#E8EBF0] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[#111111] m-0 flex items-center gap-2">
                  <Cpu size={16} className="text-[#155EEF]" /> Asset Pipeline Jobs
                </h3>
                <span className="text-[11px] text-[#595959]">
                  {gpuConfigured ? "Worker connected" : "GPU worker unconfigured"}
                </span>
              </div>

              {!gpuConfigured && (
                <div className="rounded-lg bg-[#F6F7F9] border border-[#E8EBF0] p-3 text-[12px] text-[#595959] flex items-start gap-2">
                  <AlertCircle size={14} className="text-[#155EEF] shrink-0 mt-0.5" />
                  <span>
                    Configure <code className="font-mono">GPU_WORKER_URL</code> to dispatch
                    automated <code className="font-mono">rembg</code> /{" "}
                    <code className="font-mono">TRELLIS.2</code> jobs.
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => triggerGpuJob("bg_removal")}
                  className="flex-1 rounded-lg border border-[#E8EBF0] bg-[#F6F7F9] px-3 py-2 text-[12px] font-medium text-[#111111] hover:bg-[#E8EBF0]"
                >
                  Run BG Removal
                </button>
                <button
                  type="button"
                  onClick={() => triggerGpuJob("3d_reconstruction")}
                  className="flex-1 rounded-lg border border-[#E8EBF0] bg-[#F6F7F9] px-3 py-2 text-[12px] font-medium text-[#111111] hover:bg-[#E8EBF0]"
                >
                  Run 3D GLB Job
                </button>
              </div>

              <div className="divide-y divide-[#E8EBF0]">
                {jobs.slice(0, 5).map((j: any) => (
                  <div key={j.id} className="py-2 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#111111]">{j.job_type}</span>
                      <span className="font-semibold text-[#155EEF]">{j.status}</span>
                    </div>
                    {j.error_message && (
                      <div className="text-[11px] text-red-600 mt-0.5">{j.error_message}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
