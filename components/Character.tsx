"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import type { ColorRamp, CharacterVariant } from "@/data/fighters";

// Helper to convert hex string to hex integer
function hexToInt(h: string) {
  return parseInt(h.replace("#", ""), 16);
}

// 2D SVG Fallback / Mini render
function MiniCharacter({ c, variant }: { c: ColorRamp; variant: CharacterVariant }) {
  return (
    <svg viewBox="-90 -100 180 250">
      {/* Shadow */}
      <ellipse cx="0" cy="62" rx="52" ry="18" fill="rgba(0,0,0,0.25)" />
      
      {/* Cylindrical Legs */}
      <rect x="-18" y="58" width="10" height="66" rx="3" fill={c.dim} />
      <rect x="8" y="58" width="10" height="66" rx="3" fill={c.dim} />
      <rect x="-22" y="118" width="18" height="12" rx="2" fill={c.dark} />
      <rect x="4" y="118" width="18" height="12" rx="2" fill={c.dark} />

      {/* Hip box */}
      <rect x="-26" y="44" width="52" height="18" rx="2" fill={c.dim} />

      {/* Torso Box */}
      <rect x="-34" y="-8" width="68" height="58" rx="4" fill={c.base} />
      
      {/* Shoulder Pauldrons */}
      <circle cx="-42" cy="-2" r="10" fill={c.dim} />
      <circle cx="42" cy="-2" r="10" fill={c.dim} />
      
      {/* Arms & Fists */}
      <rect x="-46" y="8" width="8" height="34" rx="2" fill={c.base} />
      <rect x="38" y="8" width="8" height="34" rx="2" fill={c.base} />
      <circle cx="-42" cy="46" r="8" fill={c.dark} />
      <circle cx="42" cy="46" r="8" fill={c.dark} />

      {/* Torso Reactor Core */}
      <circle cx="0" cy="20" r="12" fill={c.light} style={{ filter: `drop-shadow(0 0 6px ${c.light})` }} />
      <circle cx="0" cy="20" r="5" fill={c.pale} />

      {/* Head Sphere */}
      <circle cx="0" cy="-38" r="22" fill={c.base} />
      {/* Visor Box */}
      <rect x="-18" y="-44" width="36" height="8" rx="2" fill={c.light} style={{ filter: `drop-shadow(0 0 5px ${c.light})` }} />
      {/* Antenna Fin */}
      <polygon points="-4,-60 0,-74 4,-60" fill={c.dim} />
    </svg>
  );
}

// Glow Sprite Helper for Three.js
function createGlowSprite(colorHex: string) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.35, colorHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.9, 0.9, 0.9);
  return sprite;
}

// standalone Three.js build function
function buildRobot(colors: ColorRamp, variant: CharacterVariant) {
  const group = new THREE.Group();
  const matBase = new THREE.MeshStandardMaterial({ color: hexToInt(colors.base), metalness: 0.65, roughness: 0.35 });
  const matDim  = new THREE.MeshStandardMaterial({ color: hexToInt(colors.dim),  metalness: 0.6,  roughness: 0.4 });
  const matDark = new THREE.MeshStandardMaterial({ color: hexToInt(colors.dark), metalness: 0.4,  roughness: 0.6 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.55), matBase);
  torso.position.y = 0.95;
  torso.castShadow = true;
  group.add(torso);

  // Hip
  const hip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.46), matDim);
  hip.position.y = 0.32;
  hip.castShadow = true;
  group.add(hip);

  // Legs
  [-0.2, 0.2].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.85, 8), matDim);
    leg.position.set(sx, -0.15, 0);
    leg.castShadow = true;
    group.add(leg);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.32), matDark);
    foot.position.set(sx, -0.62, 0.05);
    foot.castShadow = true;
    group.add(foot);
  });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), matBase);
  head.position.y = 1.78;
  head.castShadow = true;
  group.add(head);

  // Visor
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.08, 0.06),
    new THREE.MeshStandardMaterial({
      color: hexToInt(colors.dark),
      emissive: hexToInt(colors.light),
      emissiveIntensity: 1.4,
      metalness: 0.2,
      roughness: 0.3
    })
  );
  visor.position.set(0, 1.8, -0.28);
  group.add(visor);

  // Fin
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), matDim);
  fin.position.set(0, 2.12, -0.02);
  group.add(fin);

  // Arms
  let armPivotFront: THREE.Group | null = null;
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.6 * side, 1.5, 0);
    
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matDim);
    pauldron.castShadow = true;
    pivot.add(pauldron);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.42, 8), matBase);
    upper.position.y = -0.24;
    upper.castShadow = true;
    pivot.add(upper);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.4, 8), matDim);
    fore.position.y = -0.62;
    fore.castShadow = true;
    pivot.add(fore);

    // Bulky fists for brawler
    const fistScale = variant === "brawler" ? 0.21 : 0.13;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(fistScale, 8, 8), matDark);
    fist.position.y = -0.86;
    fist.castShadow = true;
    pivot.add(fist);

    group.add(pivot);
    if (side === -1) armPivotFront = pivot;
  });

  // Reactor Core
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshStandardMaterial({
      color: hexToInt(colors.light),
      emissive: hexToInt(colors.light),
      emissiveIntensity: 1.5,
      metalness: 0.2,
      roughness: 0.25
    })
  );
  core.position.set(0, 0.98, -0.3);
  group.add(core);

  const glow = createGlowSprite(colors.light);
  glow.position.copy(core.position);
  group.add(glow);

  // Custom visual additions to distinguish variants
  if (variant === "hero") {
    // Glowing teal energy saber on back
    const saber = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), new THREE.MeshStandardMaterial({ color: hexToInt(colors.light), emissive: hexToInt(colors.light), emissiveIntensity: 2.0 }));
    saber.position.set(0.3, 1.2, 0.4);
    saber.rotation.set(0.2, 0, 0.5);
    group.add(saber);
  } else if (variant === "samurai") {
    // Katana handle on waist
    const katana = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), matDark);
    katana.position.set(0.4, 0.6, 0.1);
    katana.rotation.set(0, 0, -1.2);
    group.add(katana);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 8), new THREE.MeshStandardMaterial({ color: hexToInt(colors.light), emissive: hexToInt(colors.light) }));
    guard.position.set(0.32, 0.72, 0.1);
    guard.rotation.set(0, 0, -1.2);
    group.add(guard);
  } else if (variant === "archer") {
    // Sleek flight bow wings
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.25), matDim);
    wingL.position.set(-0.4, 1.2, 0.35);
    wingL.rotation.set(0.2, -0.4, 0.8);
    group.add(wingL);
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.25), matDim);
    wingR.position.set(0.4, 1.2, 0.35);
    wingR.rotation.set(0.2, 0.4, -0.8);
    group.add(wingR);
  } else if (variant === "mage") {
    // Torus floating ring around core
    const ringGeom = new THREE.TorusGeometry(0.24, 0.02, 8, 24);
    const ringMat = new THREE.MeshStandardMaterial({ color: hexToInt(colors.light), emissive: hexToInt(colors.light), emissiveIntensity: 2.0 });
    const psiRing = new THREE.Mesh(ringGeom, ringMat);
    psiRing.position.copy(core.position);
    psiRing.rotation.x = Math.PI / 2;
    group.add(psiRing);
    (group as any).psiRing = psiRing;
  } else if (variant === "kunoichi") {
    // Flowing neon fabric scarf
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.7), new THREE.MeshStandardMaterial({ color: hexToInt(colors.light), emissive: hexToInt(colors.light) }));
    scarf.position.set(0.2, 1.48, 0.35);
    scarf.rotation.set(-0.1, 0.3, 0.2);
    group.add(scarf);
  }

  return { group, core, glowSprite: glow, armPivot: armPivotFront };
}

export default function Character({ 
  c, 
  variant = "hero",
  look = "forward",
  mood = "neutral",
  isMini = false
}: { 
  c: ColorRamp; 
  variant?: CharacterVariant;
  look?: "forward" | "left" | "right";
  mood?: "neutral" | "combat";
  isMini?: boolean;
}) {
  const mountRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isMini || !mountRef.current) return;

    const canvas = mountRef.current;
    
    // Size check
    let w = canvas.clientWidth || 150;
    let h = canvas.clientHeight || 250;
    
    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(w, h, false);

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
    camera.position.set(0, 1.4, 4.2);

    // Ambient Hemisphere Light
    const ambient = new THREE.HemisphereLight(0x33484c, 0x100a08, 0.7);
    scene.add(ambient);

    // Key Directional Light
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(2, 4, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    scene.add(key);

    // Rim Light (color matches active fighter color ramp)
    const rimColor = hexToInt(c.light);
    const rim = new THREE.PointLight(rimColor, 5, 6, 2);
    rim.position.set(-1.6, 1.6, 1.2);
    scene.add(rim);

    // Build robot
    const robot = buildRobot(c, variant);
    scene.add(robot.group);

    // Expose robot reference to DOM parent for Arena animation
    const containerEl = canvas.parentElement;
    if (containerEl) {
      (containerEl as any).robot = robot;
    }

    // Gaze/Visor adjustment based on look prop
    if (look === "right" && robot.group) {
      // Visually rotate head slightly to the right (towards the opponent)
      robot.group.rotation.y = 0.25;
    } else if (look === "left" && robot.group) {
      robot.group.rotation.y = -0.25;
    }

    // GSAP Idle animations: bobbing the robot and pulsing reactor core
    const bobTween = gsap.to(robot.group.position, {
      y: 0.05,
      duration: 1.8 + Math.random() * 0.4,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1
    });

    const pulseTween = gsap.to(robot.core.material, {
      emissiveIntensity: 2.0,
      duration: 1.0 + Math.random() * 0.3,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1
    });

    // Orbit controls simulation (drag to rotate + wheel to zoom)
    let autoRotate = true;
    let dragging = false;
    let lastX = 0;
    let rotY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      autoRotate = false;
      lastX = e.clientX;
    };

    const onUp = () => {
      dragging = false;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      rotY += dx * 0.01;
      autoRotate = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.min(7.0, Math.max(2.2, camera.position.z + e.deltaY * 0.003));
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    // Handle resize
    const handleResize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", handleResize);

    // Animation frame loop
    let frameId: number;
    const tick = () => {
      if (autoRotate) {
        rotY += 0.006;
      }
      
      if (robot.group) {
        robot.group.rotation.y = rotY;
        // Face adjustments in tick
        if (look === "right") {
          robot.group.rotation.y = rotY + 0.2;
        } else if (look === "left") {
          robot.group.rotation.y = rotY - 0.2;
        }
      }

      // Rotate Mage PSI Torus Ring
      if ((robot.group as any).psiRing) {
        (robot.group as any).psiRing.rotation.z += 0.015;
      }

      camera.lookAt(0, 0.9, 0);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    };
    tick();

    // Cleanups
    return () => {
      cancelAnimationFrame(frameId);
      bobTween.kill();
      pulseTween.kill();
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("wheel", onWheel);
      
      // Dispose materials and geometries
      robot.group.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          if (node.geometry) node.geometry.dispose();
          if (Array.isArray(node.material)) {
            node.material.forEach((m) => m.dispose());
          } else if (node.material) {
            node.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [c, variant, look, mood, isMini]);

  if (isMini) {
    return <MiniCharacter c={c} variant={variant} />;
  }

  return (
    <div className="three-character-container" style={{ width: "100%", height: "100%", position: "relative" }}>
      <canvas ref={mountRef} style={{ width: "100%", height: "100%", display: "block" }} />
      {/* Dummy core element to satisfy Arena.tsx querySelector and prevent crash */}
      <svg style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}>
        <circle className="core" cx="0" cy="0" r="1" fill={c.light} />
      </svg>
    </div>
  );
}
