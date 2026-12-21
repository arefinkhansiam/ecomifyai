import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { validateGlbBuffer } from "./validation";
import type { ArCategory, ArSubtype, AssetValidationResult, DimensionsCm } from "./types";

export interface GeneratedGlbOutput {
  glbFile: File;
  buffer: ArrayBuffer;
  validation: AssetValidationResult;
  modelKind: "2.5d_textured_glb";
}

function resolvePhysicalWidthMeters(
  category: ArCategory,
  subtype?: ArSubtype,
  dimensionsCm?: DimensionsCm & { frameWidthMm?: number; ringSizeMm?: number },
): number {
  if (category === "eyewear") {
    return (dimensionsCm?.frameWidthMm || 140) / 1000;
  }
  if (category === "jewellery") {
    if (subtype === "ring") return (dimensionsCm?.ringSizeMm || 20) / 1000;
    if (subtype === "watch" || subtype === "bracelet") return 0.055;
    if (subtype === "earrings") return 0.032;
    return 0.18;
  }
  if (category === "furniture") {
    return (dimensionsCm?.width || 85) / 100;
  }
  return 0.52;
}

async function loadImageBitmapFromSource(src: File | string): Promise<HTMLImageElement> {
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (typeof src !== "string") URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      if (typeof src !== "string") URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/**
 * Generates a real binary glTF 2.0 (.glb) 2.5D textured PBR asset in the browser
 * from a transparent product PNG so Eyewear, Jewellery, and Furniture 3D/AR viewers
 * work immediately even when an external GPU worker is not configured.
 */
export async function generate25dGlbFromImage(params: {
  source: File | string;
  productName: string;
  category: ArCategory;
  subtype?: ArSubtype;
  dimensionsCm?: DimensionsCm & { frameWidthMm?: number; ringSizeMm?: number };
}): Promise<GeneratedGlbOutput> {
  const img = await loadImageBitmapFromSource(params.source);
  const aspect = Math.max(0.2, Math.min(5, (img.naturalWidth || 512) / Math.max(1, img.naturalHeight || 512)));

  // Downscale texture to max 1024px so generated GLB stays fast and under ~1.5 MB for mobile AR
  const maxTex = 1024;
  const scale = Math.min(1, maxTex / Math.max(img.naturalWidth || 512, img.naturalHeight || 512));
  const tw = Math.max(64, Math.round((img.naturalWidth || 512) * scale));
  const th = Math.max(64, Math.round((img.naturalHeight || 512) * scale));

  const texCanvas = document.createElement("canvas");
  texCanvas.width = tw;
  texCanvas.height = th;
  const ctx = texCanvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable for GLB texture baking.");
  ctx.drawImage(img, 0, 0, tw, th);

  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const widthM = resolvePhysicalWidthMeters(params.category, params.subtype, params.dimensionsCm);
  const heightM =
    params.category === "furniture" && params.dimensionsCm?.height
      ? params.dimensionsCm.height / 100
      : widthM / aspect;
  const depthM = Math.max(0.004, Math.min(0.06, widthM * 0.04));

  const group = new THREE.Group();
  group.name = `${params.category}_25d_asset`;

  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
    roughness: params.category === "jewellery" ? 0.25 : 0.6,
    metalness: params.category === "jewellery" ? 0.65 : 0.08,
  });

  // Layered 2.5D depth stack (front, middle, back) so slight head/orbit angles retain volume
  const layers = 3;
  for (let i = 0; i < layers; i++) {
    const geom = new THREE.PlaneGeometry(widthM, heightM, 4, 4);
    // Subtle wrap curvature for eyewear & rings
    if (params.category === "eyewear" || params.subtype === "ring") {
      const posAttr = geom.attributes.position;
      for (let v = 0; v < posAttr.count; v++) {
        const vx = posAttr.getX(v);
        const normX = vx / Math.max(0.001, widthM / 2);
        const curveZ = -Math.pow(normX, 2) * (widthM * 0.08);
        posAttr.setZ(v, curveZ);
      }
      geom.computeVertexNormals();
    }
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = `layer_${i}`;
    mesh.position.z = (i - 1) * (depthM / 2);
    if (params.category === "furniture") {
      mesh.position.y = heightM / 2; // Anchor furniture base on floor y=0
    }
    group.add(mesh);
  }

  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(group, { binary: true });
  if (!(result instanceof ArrayBuffer)) {
    throw new Error("GLTFExporter did not return a binary GLB ArrayBuffer.");
  }

  const validation = validateGlbBuffer(result, params.category, 15 * 1024 * 1024);
  if (!validation.valid) {
    throw new Error(validation.checks.find((c) => !c.passed)?.detail || "Generated GLB failed validation.");
  }

  const safeSlug = (params.productName || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "product";

  const glbFile = new File([result], `${safeSlug}-ar.glb`, { type: "model/gltf-binary" });

  texture.dispose();
  mat.dispose();

  return {
    glbFile,
    buffer: result,
    validation,
    modelKind: "2.5d_textured_glb",
  };
}
