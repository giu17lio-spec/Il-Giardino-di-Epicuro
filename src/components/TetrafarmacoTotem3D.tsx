import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";

export interface TotemFaceSpec {
  id: number;
  numeral: string;
  title: string;
  inscription: string;
  reflection: string;
  accentHex: string;
  yawAngle: number;
}

export const TOTEM_FACES: TotemFaceSpec[] = [
  {
    id: 0,
    numeral: "I",
    title: "Gli dèi non sono da temere",
    inscription: "Gli dèi vivono beati negli spazi tra i mondi: non puniscono e non si adirano.",
    reflection:
      "La prima faccia del totem libera lo sguardo dall'ansia del castigo. Il divino, nella sua quiete perfetta, non interviene a tormentare i mortali.",
    accentHex: "#4B89AC",
    yawAngle: 0,
  },
  {
    id: 1,
    numeral: "II",
    title: "La morte non è nulla per noi",
    inscription: "Quando ci siamo noi, lei non c'è; quando c'è lei, noi non ci siamo più.",
    reflection:
      "Sulla seconda faccia, il timore del nulla viene dissolto con chiarezza: ciò che non produce sensazione non può recare né gioia né dolore.",
    accentHex: "#556B2F",
    yawAngle: -Math.PI / 2,
  },
  {
    id: 2,
    numeral: "III",
    title: "Il bene autentico è facile da procurare",
    inscription: "La natura chiede poco: pane semplice, acqua chiara, un tetto e un amico.",
    reflection:
      "La terza faccia ricorda la misura dell'orto: la serenità non richiede ricchezze rare, ma attenzione a ciò che è davvero necessario.",
    accentHex: "#C59B42",
    yawAngle: -Math.PI,
  },
  {
    id: 3,
    numeral: "IV",
    title: "Il male o è breve o è sopportabile",
    inscription: "Il dolore acuto passa presto; quello lungo lascia spazio alla memoria lieta.",
    reflection:
      "Sulla quarta faccia, anche la fragilità del corpo trova sollievo: la forza d'animo e gli amici aiutano ad attraversare ogni prova.",
    accentHex: "#C66B49",
    yawAngle: -(3 * Math.PI) / 2,
  },
];

interface TetrafarmacoTotem3DProps {
  activeFace: number;
  onSelectFace: (index: number) => void;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function createFaceTexture(face: TotemFaceSpec, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Warm 3D-printed travertine-sand filament surface with subtle horizontal layer grain
  ctx.fillStyle = "#EFE6D5";
  ctx.fillRect(0, 0, 512, 1024);

  ctx.fillStyle = "rgba(185, 168, 140, 0.14)";
  for (let y = 0; y < 1024; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Carved inner frame
  ctx.strokeStyle = "#C59B42";
  ctx.lineWidth = 5;
  ctx.strokeRect(32, 42, 448, 940);

  ctx.strokeStyle = "rgba(44, 38, 31, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 56, 420, 912);

  // Numeral medallion at top
  ctx.fillStyle = face.accentHex;
  ctx.beginPath();
  ctx.arc(256, 145, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFDF8";
  ctx.font = "600 36px Cinzel, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(face.numeral, 256, 147);

  // Small header label
  ctx.fillStyle = "#7B6E5D";
  ctx.font = "600 20px Cinzel, Georgia, serif";
  ctx.fillText("TETRAFARMACO", 256, 232);

  // Divider line
  ctx.strokeStyle = "#C59B42";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(156, 265);
  ctx.lineTo(356, 265);
  ctx.stroke();

  // Main remedy title
  ctx.fillStyle = "#2C261F";
  ctx.font = "700 42px Cormorant Garamond, Georgia, serif";
  const titleLines = wrapLines(ctx, face.title, 360);
  let yCursor = 350;
  for (const l of titleLines) {
    ctx.fillText(l, 256, yCursor);
    yCursor += 54;
  }

  // Olive leaf motif
  ctx.strokeStyle = "#556B2F";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(186, yCursor + 36);
  ctx.quadraticCurveTo(256, yCursor + 20, 326, yCursor + 36);
  ctx.stroke();

  // Carved inscription body
  ctx.fillStyle = "#4A4136";
  ctx.font = "italic 32px Cormorant Garamond, Georgia, serif";
  const bodyLines = wrapLines(ctx, `«${face.inscription}»`, 355);
  yCursor += 105;
  for (const l of bodyLines) {
    ctx.fillText(l, 256, yCursor);
    yCursor += 44;
  }

  // Bottom seal
  ctx.fillStyle = "#8C6D3F";
  ctx.font = "600 18px Cinzel, Georgia, serif";
  ctx.fillText("IL GIARDINO · ATENE", 256, 910);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export const TetrafarmacoTotem3D: React.FC<TetrafarmacoTotem3DProps> = ({
  activeFace,
  onSelectFace,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetYawRef = useRef(TOTEM_FACES[activeFace]?.yawAngle ?? 0);
  const autoSnapRef = useRef(true);
  const onSelectFaceRef = useRef(onSelectFace);
  onSelectFaceRef.current = onSelectFace;

  useEffect(() => {
    targetYawRef.current = TOTEM_FACES[activeFace]?.yawAngle ?? 0;
    autoSnapRef.current = true;
  }, [activeFace]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard as specified in Three.js skill
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) return true;
        const ext = probe.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(380, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#F4ECE0");
    scene.fog = new THREE.Fog("#F4ECE0", 9, 18);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.7, 5.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Studio warm/cool 3-point lighting
    const hemiLight = new THREE.HemisphereLight("#FFFDF8", "#C8B89E", 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#FFF5E4", 1.8);
    keyLight.position.set(3.5, 5.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#DCEBF2", 0.65);
    rimLight.position.set(-4, 3, -3.5);
    scene.add(rimLight);

    // Pedestal floor & contact shadow disc
    const floorGeo = new THREE.CircleGeometry(4.5, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#E8DEC9",
      roughness: 0.92,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.52;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    // Soft radial contact shadow plane
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext("2d")!;
    const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, "rgba(44, 38, 31, 0.35)");
    grad.addColorStop(1, "rgba(44, 38, 31, 0)");
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -1.5;
    scene.add(contactPlane);

    // Composite multi-part Totem Group
    const totemGroup = new THREE.Group();
    scene.add(totemGroup);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: "#E3D6BF",
      roughness: 0.78,
      metalness: 0.04,
    });

    const terracottaMat = new THREE.MeshStandardMaterial({
      color: "#C66B49",
      roughness: 0.68,
      metalness: 0.06,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: "#C59B42",
      roughness: 0.28,
      metalness: 0.85,
    });

    // Part 1: Stepped plinth base
    const baseLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 1.42), stoneMat);
    baseLower.position.y = -1.42;
    baseLower.castShadow = !isSoftwareGl;
    baseLower.receiveShadow = !isSoftwareGl;
    totemGroup.add(baseLower);

    const baseUpper = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 1.22), terracottaMat);
    baseUpper.position.y = -1.27;
    baseUpper.castShadow = !isSoftwareGl;
    baseUpper.receiveShadow = !isSoftwareGl;
    totemGroup.add(baseUpper);

    // Part 2: Brass collar ring
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 1.12), brassMat);
    collar.position.y = -1.17;
    totemGroup.add(collar);

    // Part 3: Core Totem Body + 4 distinct carved Face Plates
    const bodyCore = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.15, 1.0), stoneMat);
    bodyCore.position.y = -0.06;
    bodyCore.castShadow = !isSoftwareGl;
    bodyCore.receiveShadow = !isSoftwareGl;
    totemGroup.add(bodyCore);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const faceTextures = TOTEM_FACES.map((f) => createFaceTexture(f, maxAniso));
    const faceMaterials = faceTextures.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.62,
          metalness: 0.05,
        })
    );

    const facePlaneGeo = new THREE.PlaneGeometry(0.92, 1.98);
    // Face 0 (+Z), Face 1 (+X), Face 2 (-Z), Face 3 (-X)
    const faceConfigs = [
      { pos: [0, -0.06, 0.504], rotY: 0 },
      { pos: [0.504, -0.06, 0], rotY: Math.PI / 2 },
      { pos: [0, -0.06, -0.504], rotY: Math.PI },
      { pos: [-0.504, -0.06, 0], rotY: -Math.PI / 2 },
    ];

    const clickableFaceMeshes: THREE.Mesh[] = [];
    faceConfigs.forEach((cfg, idx) => {
      const plane = new THREE.Mesh(facePlaneGeo, faceMaterials[idx]);
      plane.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      plane.rotation.y = cfg.rotY;
      plane.userData.faceIndex = idx;
      totemGroup.add(plane);
      clickableFaceMeshes.push(plane);
    });

    // Part 4: 4 vertical corner ribs (accent silhouettes)
    const ribGeo = new THREE.BoxGeometry(0.08, 2.18, 0.08);
    const ribOffsets = [
      [-0.5, -0.06, 0.5],
      [0.5, -0.06, 0.5],
      [0.5, -0.06, -0.5],
      [-0.5, -0.06, -0.5],
    ];
    ribOffsets.forEach(([rx, ry, rz]) => {
      const rib = new THREE.Mesh(ribGeo, brassMat);
      rib.position.set(rx, ry, rz);
      totemGroup.add(rib);
    });

    // Part 5: Stepped cap & pyramid finial
    const topCollar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.07, 1.12), brassMat);
    topCollar.position.y = 1.05;
    totemGroup.add(topCollar);

    const pyramid = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.42, 4), terracottaMat);
    pyramid.rotation.y = Math.PI / 4;
    pyramid.position.y = 1.3;
    pyramid.castShadow = !isSoftwareGl;
    totemGroup.add(pyramid);

    const apexOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), brassMat);
    apexOrb.position.y = 1.54;
    totemGroup.add(apexOrb);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minPolarAngle = Math.PI * 0.36;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.target.set(0, -0.05, 0);

    controls.addEventListener("start", () => {
      autoSnapRef.current = false;
    });

    // Raycast click on face
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 8) return; // ignore drag
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableFaceMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.faceIndex;
        if (typeof idx === "number") {
          onSelectFaceRef.current(idx);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // Animation / render loop
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.05, clock.getDelta());

      if (autoSnapRef.current) {
        // Smoothly damp totem rotation + gently bring camera back toward front-center
        totemGroup.rotation.y = THREE.MathUtils.damp(
          totemGroup.rotation.y,
          targetYawRef.current,
          5.5,
          delta
        );
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 4, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 5.1, 4, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(380, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      envTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      baseLower.geometry.dispose();
      baseUpper.geometry.dispose();
      collar.geometry.dispose();
      bodyCore.geometry.dispose();
      facePlaneGeo.dispose();
      ribGeo.dispose();
      topCollar.geometry.dispose();
      pyramid.geometry.dispose();
      apexOrb.geometry.dispose();
      stoneMat.dispose();
      terracottaMat.dispose();
      brassMat.dispose();
      faceTextures.forEach((t) => t.dispose());
      faceMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden border border-[#D8CBB4] bg-[#F4ECE0]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-[#FFFDF8]/92 border border-[#D8CBB4] text-[11px] text-[#5A5043] whitespace-nowrap">
        Trascina per ruotare il totem · Tocca una faccia o usa i pulsanti
      </p>
    </div>
  );
};

function buildPrintableTotemGroup(): {
  root: THREE.Group;
  dispose: () => void;
} {
  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };

  const mat = new THREE.MeshStandardMaterial({ color: "#E3D6BF" });
  const assembly = new THREE.Group();
  assembly.name = "TotemTetrafarmaco";

  // Overlapping solid primitives (watertight per component, millimeter scale at 40x)
  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = assembly,
    rotZ = 0
  ) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    if (rotZ !== 0) mesh.rotation.z = rotZ;
    parent.add(mesh);
  };

  // Plinth & collars (each overlaps vertically with neighbors by >= 0.01 units)
  addBox(1.42, 0.16, 1.42, 0, -1.42, 0);
  addBox(1.22, 0.16, 1.22, 0, -1.28, 0);
  addBox(1.12, 0.08, 1.12, 0, -1.17, 0);
  addBox(1.0, 2.16, 1.0, 0, -0.06, 0);

  // Corner ribs
  const ribOffsets: [number, number][] = [
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, -0.5],
    [-0.5, -0.5],
  ];
  ribOffsets.forEach(([rx, rz]) => {
    addBox(0.08, 2.18, 0.08, rx, -0.06, rz);
  });

  // Upper collar & pyramid finial
  addBox(1.12, 0.08, 1.12, 0, 1.04, 0);

  const pyramid = new THREE.Mesh(track(new THREE.ConeGeometry(0.72, 0.44, 4)), mat);
  pyramid.rotation.y = Math.PI / 4;
  pyramid.position.y = 1.29;
  assembly.add(pyramid);

  const apexOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 24, 24)), mat);
  apexOrb.position.y = 1.53;
  assembly.add(apexOrb);

  // Tactile 3D reliefs on all four faces: I (+Z), II (+X), III (-Z), IV (-X)
  const faceAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  faceAngles.forEach((rotY, idx) => {
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = rotY;
    assembly.add(faceGroup);

    // Carved inner border frame
    addBox(0.76, 0.036, 0.036, 0, 0.85, 0.506, faceGroup);
    addBox(0.76, 0.036, 0.036, 0, -0.97, 0.506, faceGroup);
    addBox(0.036, 1.856, 0.036, -0.362, -0.06, 0.506, faceGroup);
    addBox(0.036, 1.856, 0.036, 0.362, -0.06, 0.506, faceGroup);

    // Top solar medallion disc
    const medallion = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.115, 0.125, 0.032, 32)),
      mat
    );
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 0.58, 0.504);
    faceGroup.add(medallion);

    // Raised Roman numerals (I, II, III, IV)
    if (idx === 0) {
      addBox(0.056, 0.34, 0.04, 0, 0.16, 0.508, faceGroup);
      addBox(0.18, 0.045, 0.04, 0, 0.315, 0.508, faceGroup);
      addBox(0.18, 0.045, 0.04, 0, 0.005, 0.508, faceGroup);
    } else if (idx === 1) {
      addBox(0.052, 0.34, 0.04, -0.075, 0.16, 0.508, faceGroup);
      addBox(0.052, 0.34, 0.04, 0.075, 0.16, 0.508, faceGroup);
      addBox(0.28, 0.045, 0.04, 0, 0.315, 0.508, faceGroup);
      addBox(0.28, 0.045, 0.04, 0, 0.005, 0.508, faceGroup);
    } else if (idx === 2) {
      addBox(0.048, 0.34, 0.04, -0.11, 0.16, 0.508, faceGroup);
      addBox(0.048, 0.34, 0.04, 0, 0.16, 0.508, faceGroup);
      addBox(0.048, 0.34, 0.04, 0.11, 0.16, 0.508, faceGroup);
      addBox(0.35, 0.045, 0.04, 0, 0.315, 0.508, faceGroup);
      addBox(0.35, 0.045, 0.04, 0, 0.005, 0.508, faceGroup);
    } else {
      // IV
      addBox(0.048, 0.34, 0.04, -0.14, 0.16, 0.508, faceGroup);
      addBox(0.13, 0.044, 0.04, -0.14, 0.315, 0.508, faceGroup);
      addBox(0.13, 0.044, 0.04, -0.14, 0.005, 0.508, faceGroup);

      addBox(0.048, 0.35, 0.04, 0.03, 0.16, 0.508, faceGroup, 0.24);
      addBox(0.048, 0.35, 0.04, 0.125, 0.16, 0.508, faceGroup, -0.24);
      addBox(0.085, 0.044, 0.04, 0.078, 0.005, 0.508, faceGroup);
      addBox(0.09, 0.044, 0.04, -0.008, 0.315, 0.508, faceGroup);
      addBox(0.09, 0.044, 0.04, 0.165, 0.315, 0.508, faceGroup);
    }

    // Stylized epigraphic lines below each Roman numeral
    addBox(0.46, 0.034, 0.032, 0, -0.24, 0.506, faceGroup);
    addBox(0.54, 0.034, 0.032, 0, -0.39, 0.506, faceGroup);
    addBox(0.36, 0.034, 0.032, 0, -0.54, 0.506, faceGroup);
  });

  // Rotate to Z-up print bed convention and scale to ~125 mm height (base 56.8 x 56.8 mm)
  const root = new THREE.Group();
  root.name = "TotemTetrafarmaco_Printable_ZUp";
  assembly.rotation.x = Math.PI / 2;
  assembly.scale.setScalar(40);
  root.add(assembly);
  root.updateMatrixWorld(true);

  const bbox = new THREE.Box3().setFromObject(root);
  assembly.position.z -= bbox.min.z;
  root.updateMatrixWorld(true);

  return {
    root,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      mat.dispose();
    },
  };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportTotemSTL(filename = "totem-tetrafarmaco-epicuro.stl") {
  const { root, dispose } = buildPrintableTotemGroup();
  try {
    const exporter = new STLExporter();
    const result = exporter.parse(root, { binary: true });
    const blob =
      result instanceof DataView
        ? new Blob([result.buffer as ArrayBuffer], { type: "model/stl" })
        : new Blob([result], { type: "model/stl" });
    triggerBlobDownload(blob, filename);
  } finally {
    dispose();
  }
}

export function exportTotemOBJ(filename = "totem-tetrafarmaco-epicuro.obj") {
  const { root, dispose } = buildPrintableTotemGroup();
  try {
    const exporter = new OBJExporter();
    const objText = exporter.parse(root);
    const blob = new Blob([objText], { type: "text/plain;charset=utf-8" });
    triggerBlobDownload(blob, filename);
  } finally {
    dispose();
  }
}
