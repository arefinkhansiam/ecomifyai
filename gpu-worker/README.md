# Easibie GPU 2D-to-3D Reconstruction Worker

This container runs **rembg** (`isnet-general-use`, Apache-2.0) + **TripoSR** (Apache-2.0) + **trimesh** GLB centering and quadric decimation (<40k faces) on an NVIDIA A10G / L4 (24 GB VRAM) serverless GPU.

## Environment Variables
- `GPU_WORKER_TOKEN`: Shared HMAC-SHA256 secret matching Easibie's `GPU_WORKER_TOKEN`.
- `SUPABASE_URL`: Lovable Cloud project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Lovable Cloud service-role key for uploading `.glb` outputs to `product-images`.

## Deploy (RunPod Serverless / Modal / Docker)
```bash
docker build -t easibie-gpu-worker .
docker run --gpus all -p 8000:8000 \
  -e GPU_WORKER_TOKEN=... \
  -e SUPABASE_URL=... \
  -e SUPABASE_SERVICE_ROLE_KEY=... \
  easibie-gpu-worker
```
Then set `GPU_WORKER_URL=https://your-worker-endpoint` and `GPU_WORKER_TOKEN=...` in Easibie's Lovable Cloud server secrets.
