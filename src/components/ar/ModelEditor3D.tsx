import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RotateCcw, Box } from "lucide-react";

interface ModelEditor3DProps {
  glbUrl: string;
  position: [number, number, number];
  rotationDeg: [number, number, number];
  scale: [number, number, number];
  showGrid?: boolean;
  showBoundingBox?: boolean;
  onInspected?: (stats: {
    triangles: number;
    meshes: number;
    materials: number;
    materialNames?: string[];
    bounds?: [number, number, number];
  }) => void;
}

export function ModelEditor3D({
  glbUrl,
  position,
  rotationDeg,
  scale,
  showGrid = true,
  showBoundingBox = true,
  onInspected,
}: ModelEditor3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const boxHelperRef = useRef<THREE.BoxHelper | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf6f7f9);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 100);
    camera.position.set(0.6, 0.45, 0.9);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 1.4);
    dir.position.set(2, 3, 2);
    scene.add(dir);

    if (showGrid) {
      const grid = new THREE.GridHelper(2, 20, 0xcbd5e1, 0xe8ebf0);
      scene.add(grid);
      const axes = new THREE.AxesHelper(0.35);
      scene.add(axes);
    }

    const group = new THREE.Group();
    modelGroupRef.current = group;
    scene.add(group);

    setLoading(true);
    setError(null);
    const loader = new GLTFLoader();
    loader.load(
      glbUrl,
      (gltf) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        root.position.sub(center);
        const normScale = 0.5 / maxDim;
        root.scale.multiplyScalar(normScale);

        group.add(root);

        if (showBoundingBox) {
          const helper = new THREE.BoxHelper(group, 0x155eef);
          boxHelperRef.current = helper;
          scene.add(helper);
        }

        let triangles = 0;
        let meshes = 0;
        const materials = new Set<string>();
        const materialNames: string[] = [];
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            meshes += 1;
            const geom = obj.geometry;
            if (geom.index) triangles += Math.floor(geom.index.count / 3);
            else if (geom.attributes.position) triangles += Math.floor(geom.attributes.position.count / 3);
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m && !materials.has(m.uuid)) {
                materials.add(m.uuid);
                materialNames.push(m.name || "Unnamed Material");
              }
            });
          }
        });
        onInspected?.({
          triangles,
          meshes,
          materials: materials.size,
          materialNames,
          bounds: [Number(size.x.toFixed(3)), Number(size.y.toFixed(3)), Number(size.z.toFixed(3))],
        });
        setLoading(false);
      },
      undefined,
      () => {
        setError("Could not load GLB model for 3D inspection.");
        setLoading(false);
      },
    );

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      boxHelperRef.current?.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [glbUrl, showGrid, showBoundingBox, onInspected]);

  useEffect(() => {
    const g = modelGroupRef.current;
    if (!g) return;
    const DEG = Math.PI / 180;
    g.position.set(position[0], position[1], position[2]);
    g.rotation.set(rotationDeg[0] * DEG, rotationDeg[1] * DEG, rotationDeg[2] * DEG);
    g.scale.set(scale[0], scale[1], scale[2]);
  }, [position, rotationDeg, scale]);

  const resetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0.6, 0.45, 0.9);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative w-full h-[360px] rounded-xl border border-[#E8EBF0] bg-[#F6F7F9] overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      <button
        type="button"
        onClick={resetView}
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E8EBF0] px-2.5 py-1.5 text-[12px] font-medium text-[#111111] shadow-xs hover:bg-[#F6F7F9]"
      >
        <RotateCcw size={13} aria-hidden="true" /> Reset view
      </button>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F6F7F9]/80 text-[13px] font-medium text-[#595959]">
          Loading 3D asset…
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F6F7F9] p-4 text-center">
          <Box size={24} className="text-[#595959]" aria-hidden="true" />
          <p className="mt-2 text-[13px] text-[#595959]">{error}</p>
        </div>
      )}
    </div>
  );
}
