FROM nvidia/cuda:12.1.1-cudnn8-runtime-ubuntu22.04

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-pip git libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN pip3 install --no-cache-dir \
    fastapi uvicorn httpx pillow rembg onnxruntime-gpu trimesh open3d \
    torch torchvision --index-url https://download.pytorch.org/whl/cu121

RUN git clone https://github.com/VAST-AI-Research/TripoSR.git /opt/TripoSR && \
    pip3 install --no-cache-dir -r /opt/TripoSR/requirements.txt

ENV PYTHONPATH="/opt/TripoSR"
COPY app.py /app/app.py

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
