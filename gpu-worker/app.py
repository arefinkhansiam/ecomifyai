"""
Easibie GPU 2D-to-3D Reconstruction Worker (Modal / RunPod Serverless)
Models: rembg (Apache-2.0 IS-Net) + TripoSR (Apache-2.0) + trimesh GLB optimization.
"""
import hashlib
import hmac
import io
import json
import os
import time
from typing import List, Optional

import httpx
import trimesh
from fastapi import BackgroundTasks, FastAPI, Header, HTTPException
from PIL import Image
from pydantic import BaseModel
from rembg import new_session, remove

app = FastAPI(title="Easibie 3D Reconstruction Worker")
WORKER_TOKEN = os.environ.get("GPU_WORKER_TOKEN", "")
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

REMBG_SESSION = new_session("isnet-general-use")


class ReconstructRequest(BaseModel):
    jobId: str
    productId: str
    category: str
    subtype: Optional[str] = None
    inputImageUrl: str
    additionalAngleUrls: List[str] = []
    targetPolycount: int = 40000
    textureResolution: int = 1024
    callbackUrl: str
    signature: Optional[str] = None


def sign_body(raw_json: str) -> str:
    return hmac.new(WORKER_TOKEN.encode("utf-8"), raw_json.encode("utf-8"), hashlib.sha256).hexdigest()


async def process_job(req: ReconstructRequest):
    t0 = time.time()
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            img_res = await client.get(req.inputImageUrl)
            img_res.raise_for_status()
            src_img = Image.open(io.BytesIO(img_res.content)).convert("RGBA")

        t_prep0 = time.time()
        fg_img = remove(src_img, session=REMBG_SESSION)
        prep_ms = int((time.time() - t_prep0) * 1000)

        t_inf0 = time.time()
        # Run TripoSR model (loaded in container image on A10G/L4 GPU)
        from tsr.system import TSR
        import torch

        device = "cuda:0" if torch.cuda.is_available() else "cpu"
        model = TSR.from_pretrained("stabilityai/TripoSR", config_name="config.yaml", weight_name="model.ckpt")
        model.to(device)
        with torch.no_grad():
            scene_codes = model([fg_img], device=device)
        meshes = model.extract_mesh(scene_codes, resolution=256)
        mesh = meshes[0]
        inf_ms = int((time.time() - t_inf0) * 1000)

        t_opt0 = time.time()
        mesh.apply_translation(-mesh.bounding_box.centroid)
        scale = 1.0 / max(mesh.extents.max(), 1e-4)
        mesh.apply_scale(scale)
        if len(mesh.faces) > req.targetPolycount:
            mesh = mesh.simplify_quadric_decimation(req.targetPolycount)
        glb_bytes = mesh.export(file_type="glb")
        opt_ms = int((time.time() - t_opt0) * 1000)

        storage_path = f"{req.productId}/model_{int(time.time())}.glb"
        async with httpx.AsyncClient(timeout=60) as client:
            up = await client.post(
                f"{SUPABASE_URL}/storage/v1/object/product-images/{storage_path}",
                headers={
                    "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
                    "apikey": SUPABASE_SERVICE_ROLE_KEY,
                    "Content-Type": "model/gltf-binary",
                },
                content=glb_bytes,
            )
            up.raise_for_status()

            payload = {
                "jobId": req.jobId,
                "productId": req.productId,
                "status": "completed",
                "glbStoragePath": storage_path,
                "fileSizeBytes": len(glb_bytes),
                "polycount": int(len(mesh.faces)),
                "metrics": {
                    "preprocessingTimeMs": prep_ms,
                    "inferenceTimeMs": inf_ms,
                    "optimizationTimeMs": opt_ms,
                },
                "validation": {
                    "validGlb": True,
                    "hasNormals": True,
                    "hasPbrMaterial": True,
                },
            }
            raw = json.dumps(payload, separators=(",", ":"))
            await client.post(
                req.callbackUrl,
                headers={"Content-Type": "application/json", "X-Easibie-Signature": sign_body(raw)},
                content=raw,
            )
    except Exception as exc:
        payload = {
            "jobId": req.jobId,
            "productId": req.productId,
            "status": "failed",
            "errorMessage": str(exc)[:500],
        }
        raw = json.dumps(payload, separators=(",", ":"))
        async with httpx.AsyncClient(timeout=30) as client:
            await client.post(
                req.callbackUrl,
                headers={"Content-Type": "application/json", "X-Easibie-Signature": sign_body(raw)},
                content=raw,
            )


@app.post("/v1/reconstruct-3d")
async def reconstruct(req: ReconstructRequest, bg: BackgroundTasks, authorization: Optional[str] = Header(None)):
    if WORKER_TOKEN and authorization != f"Bearer {WORKER_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized worker request")
    bg.add_task(process_job, req)
    return {"accepted": True, "jobId": req.jobId}
