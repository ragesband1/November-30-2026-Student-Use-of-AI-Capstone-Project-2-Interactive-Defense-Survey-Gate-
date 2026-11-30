import { Eye, Glasses, Lock, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThesisSlide } from '../types/thesis';

interface VrStageCanvasProps {
  slides: ThesisSlide[];
  completedSlideIds: string[];
  onSelectSlide: (slide: ThesisSlide) => void;
  fullscreenMode?: boolean;
}

export function VrStageCanvas({
  slides,
  completedSlideIds,
  onSelectSlide,
  fullscreenMode = false,
}: VrStageCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglLost, setWebglLost] = useState(false);
  const [vrStereo, setVrStereo] = useState(false);
  const [hoveredTitle, setHoveredTitle] = useState<string>('Drag to orbit · Click an unlocked slide in 3D space');
  const yawOffsetRef = useRef(0);
  const pitchOffsetRef = useRef(0);
  const resetSignalRef = useRef(0);

  const isSlideUnlocked = (order: number): boolean => {
    if (order === 1) return true;
    const prevSlide = slides.find((s) => s.order === order - 1);
    return prevSlide ? completedSlideIds.includes(prevSlide.id) : false;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglLost(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const handleContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');
    scene.fog = new THREE.FogExp2('#020617', 0.045);

    const camera = new THREE.PerspectiveCamera(vrStereo ? 78 : 56, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 7.2);

    // Three-point studio lighting
    const ambient = new THREE.AmbientLight('#94a3b8', 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#38bdf8', 1.8);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#6366f1', 2.4, 24);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Floor Grid
    const grid = new THREE.GridHelper(28, 28, '#0ea5e9', '#1e293b');
    grid.position.y = -1.35;
    scene.add(grid);

    // Ambient floating particle field
    const particleCount = 260;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = Math.random() * 8 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#38bdf8',
      size: 0.055,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Slide Panels arranged in curved VR arc
    const textureLoader = new THREE.TextureLoader();
    const slideMeshes: THREE.Mesh[] = [];
    const radius = 5.4;
    const angleSpread = Math.PI * 0.78;

    slides.forEach((slide, idx) => {
      const unlocked = isSlideUnlocked(slide.order);
      const completed = completedSlideIds.includes(slide.id);

      const t = slides.length > 1 ? idx / (slides.length - 1) - 0.5 : 0;
      const angle = t * angleSpread;

      const panelGroup = new THREE.Group();
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius + 2.1;
      panelGroup.position.set(x, 0.75, z);
      panelGroup.rotation.y = -angle;

      // Glowing outer bezel
      const bezelGeo = new THREE.BoxGeometry(2.35, 1.42, 0.06);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: completed ? '#059669' : unlocked ? '#06b6d4' : '#334155',
        emissive: completed ? '#047857' : unlocked ? '#0891b2' : '#0f172a',
        emissiveIntensity: unlocked ? 0.55 : 0.15,
        roughness: 0.35,
        metalness: 0.7,
      });
      const bezel = new THREE.Mesh(bezelGeo, bezelMat);
      panelGroup.add(bezel);

      // Slide texture plane
      const texture = textureLoader.load(slide.imageSrc);
      texture.colorSpace = THREE.SRGBColorSpace;
      const planeGeo = new THREE.PlaneGeometry(2.18, 1.24);
      const planeMat = new THREE.MeshStandardMaterial({
        map: texture,
        color: unlocked ? '#ffffff' : '#475569',
        roughness: 0.4,
        metalness: 0.1,
      });
      const plane = new THREE.Mesh(planeGeo, planeMat);
      plane.position.z = 0.036;
      plane.userData = { slide, unlocked, completed };
      panelGroup.add(plane);
      slideMeshes.push(plane);

      scene.add(panelGroup);
    });

    // Raycaster & Drag Orbit
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDistance = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDistance += Math.abs(dx) + Math.abs(dy);
        yawOffsetRef.current = Math.max(-1.1, Math.min(1.1, yawOffsetRef.current - dx * 0.0045));
        pitchOffsetRef.current = Math.max(-0.45, Math.min(0.45, pitchOffsetRef.current + dy * 0.003));
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(slideMeshes);
      if (hits.length > 0) {
        const data = hits[0].object.userData as {
          slide: ThesisSlide;
          unlocked: boolean;
          completed: boolean;
        };
        renderer.domElement.style.cursor = 'pointer';
        setHoveredTitle(
          data.unlocked
            ? `Slide ${data.slide.order}: ${data.slide.title} (${data.completed ? 'Viewed — Click to inspect' : 'Unlocked — Click to open'})`
            : `Slide ${data.slide.order}: ${data.slide.title} (Locked — View Slide ${data.slide.order - 1} first)`
        );
      } else {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = dragDistance < 8;
      isDragging = false;
      if (!wasClick) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(slideMeshes);
      if (hits.length > 0) {
        const data = hits[0].object.userData as { slide: ThesisSlide };
        onSelectSlide(data.slide);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      particles.rotation.y = elapsed * 0.025;

      const targetX = Math.sin(yawOffsetRef.current) * 6.8;
      const targetZ = Math.cos(yawOffsetRef.current) * 6.8 + 0.5;
      const targetY = 1.35 + pitchOffsetRef.current * 2.2;

      camera.position.x += (targetX - camera.position.x) * 0.08;
      camera.position.y += (targetY - camera.position.y) * 0.08;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.lookAt(0, 0.7, -1.8);

      if (vrStereo) {
        const halfW = Math.floor((container.clientWidth || 800) / 2);
        const fullH = container.clientHeight || 420;
        renderer.setScissorTest(true);

        // Left eye
        camera.aspect = halfW / fullH;
        camera.updateProjectionMatrix();
        renderer.setViewport(0, 0, halfW, fullH);
        renderer.setScissor(0, 0, halfW, fullH);
        camera.position.x -= 0.06;
        renderer.render(scene, camera);

        // Right eye
        renderer.setViewport(halfW, 0, halfW, fullH);
        renderer.setScissor(halfW, 0, halfW, fullH);
        camera.position.x += 0.12;
        renderer.render(scene, camera);
        camera.position.x -= 0.06;
        renderer.setScissorTest(false);
      } else {
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setViewport(0, 0, w, h);
        renderer.render(scene, camera);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.dispose();
    };
  }, [slides, completedSlideIds, vrStereo, resetSignalRef.current]);

  const handleResetView = () => {
    yawOffsetRef.current = 0;
    pitchOffsetRef.current = 0;
    resetSignalRef.current += 1;
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3 bg-slate-950/70">
        <div className="flex items-center gap-3 min-w-0">
          <Glasses className="h-4 w-4 text-cyan-400 shrink-0" />
          <span className="text-sm font-semibold text-slate-100 truncate">{hoveredTitle}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setVrStereo((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              vrStereo
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {vrStereo ? 'VR Dual-Eye: On' : 'VR Dual-Eye Mode'}
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Camera
          </button>
        </div>
      </div>

      {/* Canvas or Fallback */}
      {webglLost ? (
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-5 bg-slate-950">
          {slides.map((slide) => {
            const unlocked = isSlideUnlocked(slide.order);
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => onSelectSlide(slide)}
                className="group rounded-xl border border-slate-800 bg-slate-900 p-3 text-left hover:border-cyan-400/50 transition-colors cursor-pointer"
              >
                <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-950">
                  <img
                    src={slide.imageSrc}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${unlocked ? '' : 'opacity-40 grayscale'}`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60">
                      <Lock className="h-5 w-5 text-slate-300" />
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-200">
                  0{slide.order}. {slide.title}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`w-full bg-slate-950 ${fullscreenMode ? 'h-[62vh]' : 'h-[400px] sm:h-[460px]'}`}
        />
      )}
    </div>
  );
}
