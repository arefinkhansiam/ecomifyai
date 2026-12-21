import type { ArCategory, AssetValidationCheck, AssetValidationResult } from "./types";

const GLB_MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK_TYPE = 0x4e4f534a; // "JSON"

export function validateGlbBuffer(
  buffer: ArrayBuffer,
  category?: ArCategory,
  maxBytes = 25 * 1024 * 1024,
): AssetValidationResult {
  const checks: AssetValidationCheck[] = [];
  const fileSizeBytes = buffer.byteLength;

  if (fileSizeBytes < 20) {
    checks.push({
      name: "File integrity",
      passed: false,
      detail: "File is too small to be a valid GLB binary.",
      severity: "error",
    });
    return { valid: false, score: 0, format: "glb", fileSizeBytes, checks };
  }

  const sizeOk = fileSizeBytes <= maxBytes;
  checks.push({
    name: "File size limit",
    passed: sizeOk,
    detail: sizeOk
      ? `${(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB (within ${(maxBytes / (1024 * 1024)).toFixed(0)} MB budget)`
      : `Exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit`,
    severity: sizeOk ? "info" : "error",
  });

  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  const version = view.getUint32(4, true);
  const declaredLen = view.getUint32(8, true);

  if (magic !== GLB_MAGIC || version !== 2) {
    checks.push({
      name: "GLB v2 header",
      passed: false,
      detail: `Invalid GLB header (magic=0x${magic.toString(16)}, version=${version}). Expected glTF 2.0 binary.`,
      severity: "error",
    });
    return { valid: false, score: 0, format: "glb", fileSizeBytes, checks };
  }

  checks.push({
    name: "GLB v2 header",
    passed: true,
    detail: "Valid glTF 2.0 binary container.",
    severity: "info",
  });

  if (declaredLen > fileSizeBytes) {
    checks.push({
      name: "Container length",
      passed: false,
      detail: "Declared GLB byte length exceeds actual file size (truncated file).",
      severity: "error",
    });
    return { valid: false, score: 15, format: "glb", fileSizeBytes, checks };
  }

  const chunk0Len = view.getUint32(12, true);
  const chunk0Type = view.getUint32(16, true);
  if (chunk0Type !== JSON_CHUNK_TYPE || 20 + chunk0Len > fileSizeBytes) {
    checks.push({
      name: "JSON chunk",
      passed: false,
      detail: "Missing or truncated glTF JSON chunk.",
      severity: "error",
    });
    return { valid: false, score: 20, format: "glb", fileSizeBytes, checks };
  }

  let gltf: Record<string, unknown>;
  try {
    const jsonBytes = new Uint8Array(buffer, 20, chunk0Len);
    const jsonText = new TextDecoder().decode(jsonBytes);
    gltf = JSON.parse(jsonText) as Record<string, unknown>;
  } catch {
    checks.push({
      name: "JSON parse",
      passed: false,
      detail: "glTF JSON metadata chunk is malformed.",
      severity: "error",
    });
    return { valid: false, score: 20, format: "glb", fileSizeBytes, checks };
  }

  const meshes = Array.isArray(gltf.meshes) ? gltf.meshes : [];
  const materials = Array.isArray(gltf.materials) ? gltf.materials : [];
  const textures = Array.isArray(gltf.textures) ? gltf.textures : [];
  const accessors = Array.isArray(gltf.accessors) ? (gltf.accessors as Array<Record<string, unknown>>) : [];

  const hasMeshes = meshes.length > 0;
  checks.push({
    name: "Geometry presence",
    passed: hasMeshes,
    detail: hasMeshes ? `${meshes.length} mesh(es) found.` : "No meshes found inside GLB.",
    severity: hasMeshes ? "info" : "error",
  });

  // Compute vertex/triangle counts and bounding box from POSITION accessors
  let vertexCount = 0;
  let triangleCount = 0;
  let hasNormals = false;
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];

  for (const mesh of meshes as Array<{ primitives?: Array<{ attributes?: Record<string, number>; indices?: number }> }>) {
    for (const prim of mesh.primitives ?? []) {
      const posIdx = prim.attributes?.POSITION;
      if (typeof posIdx === "number" && accessors[posIdx]) {
        const acc = accessors[posIdx];
        const count = typeof acc.count === "number" ? acc.count : 0;
        vertexCount += count;
        if (Array.isArray(acc.min) && acc.min.length === 3) {
          min[0] = Math.min(min[0], Number(acc.min[0]));
          min[1] = Math.min(min[1], Number(acc.min[1]));
          min[2] = Math.min(min[2], Number(acc.min[2]));
        }
        if (Array.isArray(acc.max) && acc.max.length === 3) {
          max[0] = Math.max(max[0], Number(acc.max[0]));
          max[1] = Math.max(max[1], Number(acc.max[1]));
          max[2] = Math.max(max[2], Number(acc.max[2]));
        }
        if (typeof prim.indices === "number" && accessors[prim.indices]) {
          const idxCount = Number(accessors[prim.indices].count || 0);
          triangleCount += Math.floor(idxCount / 3);
        } else {
          triangleCount += Math.floor(count / 3);
        }
      }
      if (typeof prim.attributes?.NORMAL === "number") hasNormals = true;
    }
  }

  const polyBudget = category === "furniture" ? 250_000 : 120_000;
  const polyOk = triangleCount <= polyBudget;
  checks.push({
    name: "Polygon budget",
    passed: polyOk,
    detail: `${triangleCount.toLocaleString()} triangles (recommended <= ${polyBudget.toLocaleString()})`,
    severity: polyOk ? "info" : "warning",
  });

  checks.push({
    name: "Surface normals",
    passed: hasNormals,
    detail: hasNormals ? "Vertex normals present for PBR lighting." : "Missing vertex normals; shading may appear flat.",
    severity: hasNormals ? "info" : "warning",
  });

  const hasBoundingBox = Number.isFinite(min[0]) && Number.isFinite(max[0]);
  const boundingBox = hasBoundingBox
    ? {
        min,
        max,
        size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] as [number, number, number],
      }
    : undefined;

  checks.push({
    name: "Bounding box",
    passed: hasBoundingBox,
    detail: hasBoundingBox
      ? `Extent (${boundingBox!.size.map((n) => n.toFixed(2)).join(" × ")}) model units`
      : "No POSITION accessor bounds found.",
    severity: hasBoundingBox ? "info" : "warning",
  });

  const errorCount = checks.filter((c) => !c.passed && c.severity === "error").length;
  const warnCount = checks.filter((c) => !c.passed && c.severity === "warning").length;
  const valid = errorCount === 0 && hasMeshes;
  const score = Math.max(0, Math.min(100, 100 - errorCount * 40 - warnCount * 10));

  return {
    valid,
    score,
    format: "glb",
    fileSizeBytes,
    meshCount: meshes.length,
    vertexCount,
    triangleCount,
    materialCount: materials.length,
    textureCount: textures.length,
    boundingBox,
    checks,
  };
}

export function validateImageMetadata(params: {
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  maxMb?: number;
}): AssetValidationResult {
  const checks: AssetValidationCheck[] = [];
  const maxMb = params.maxMb ?? 15;
  const okMime = ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
    params.mimeType.toLowerCase(),
  );
  checks.push({
    name: "Image format",
    passed: okMime,
    detail: okMime ? `Supported (${params.mimeType})` : `Unsupported MIME type: ${params.mimeType}`,
    severity: okMime ? "info" : "error",
  });

  const okSize = params.sizeBytes > 0 && params.sizeBytes <= maxMb * 1024 * 1024;
  checks.push({
    name: "File size",
    passed: okSize,
    detail: `${(params.sizeBytes / (1024 * 1024)).toFixed(2)} MB (limit ${maxMb} MB)`,
    severity: okSize ? "info" : "error",
  });

  const minRes = Math.min(params.width, params.height);
  const okRes = minRes >= 320;
  checks.push({
    name: "Resolution",
    passed: okRes,
    detail: okRes
      ? `${params.width}×${params.height}px`
      : `${params.width}×${params.height}px is below 320px minimum`,
    severity: okRes ? "info" : "error",
  });

  const highRes = minRes >= 720;
  checks.push({
    name: "Recommended clarity",
    passed: highRes,
    detail: highRes ? "720px+ high-clarity source" : "Under 720px; 1024px+ recommended for crisp AR",
    severity: highRes ? "info" : "warning",
  });

  const format: AssetValidationResult["format"] =
    params.mimeType.includes("png")
      ? "png"
      : params.mimeType.includes("webp")
        ? "webp"
        : "jpg";

  const errorCount = checks.filter((c) => !c.passed && c.severity === "error").length;
  const warnCount = checks.filter((c) => !c.passed && c.severity === "warning").length;

  return {
    valid: errorCount === 0,
    score: Math.max(0, 100 - errorCount * 40 - warnCount * 10),
    format,
    fileSizeBytes: params.sizeBytes,
    checks,
  };
}
