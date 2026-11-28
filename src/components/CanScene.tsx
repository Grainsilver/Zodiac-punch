"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glyph, type ZodiacSign } from "@/lib/zodiac";

// PROTOTYPE CAN: a procedural slim can with a generated label.
// Replace with the real can model (GLB from Blender) once the founder supplies artwork.

// Lighten a hex colour by `amt` (0-255) for a subtle sheen.
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.min(255, v + amt).toString(16).padStart(2, "0");
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

function makeLabel(sign: ZodiacSign): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  // Base colour with a soft vertical sheen.
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, sign.canColor);
  g.addColorStop(0.5, shade(sign.canColor, 18));
  g.addColorStop(1, sign.canColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Scattered stars.
  ctx.fillStyle = sign.accent;
  for (let i = 0; i < 90; i++) {
    const x = (i * 977) % c.width;
    const y = 40 + ((i * 541) % 940);
    ctx.globalAlpha = 0.25 + ((i * 37) % 60) / 100;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The label wraps a cylinder that is wider (2πR) than it is tall, so the
  // canvas gets stretched horizontally. Pre-squash text by the same ratio.
  const SX = (c.height / 2.1) / (c.width / (2 * Math.PI * 0.4));
  const text = (t: string, x: number, y: number, font: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(SX, 1);
    ctx.font = font;
    ctx.fillText(t, 0, 0);
    ctx.restore();
  };

  // Front panel: the centre of the canvas faces the camera.
  const cx = c.width / 2;
  ctx.textAlign = "center";
  ctx.fillStyle = sign.accent;
  text(glyph(sign), cx, 430, "bold 300px serif");
  text(sign.name.toUpperCase(), cx, 580, "600 100px Georgia, serif");
  text("ZODIAC PUNCH", cx, 680, "600 64px sans-serif");
  ctx.globalAlpha = 0.85;
  text("TEQUILA COCKTAIL · 7.5% ALC/VOL · 12 FL OZ", cx, 780, "400 36px sans-serif");

  // Clear prototype marker on the back of the can.
  ctx.globalAlpha = 0.7;
  text("PROTOTYPE ARTWORK", 260, 520, "600 44px sans-serif");
  text("PROTOTYPE ARTWORK", c.width - 260, 520, "600 44px sans-serif");
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const R = 0.4; // slim-can radius
const BODY_H = 2.1;

// Metal top/bottom: a lathe profile (radius, height) spun around the Y axis.
function useEndGeometry(top: boolean) {
  return useMemo(() => {
    const s = top ? 1 : -1;
    const pts = [
      [R, 0], [R * 0.94, 0.08], [R * 0.86, 0.15], [R * 0.86, 0.19], [R * 0.8, 0.17], [0, 0.17],
    ].map(([x, y]) => new THREE.Vector2(x, y * s));
    if (!top) pts.reverse();
    return new THREE.LatheGeometry(pts, 96);
  }, [top]);
}

function Can({ sign }: { sign: ZodiacSign }) {
  const ref = useRef<THREE.Group>(null);
  const topGeo = useEndGeometry(true);
  const bottomGeo = useEndGeometry(false);

  const texture = useMemo(() => makeLabel(sign), [sign]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.35;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
      <group ref={ref} rotation={[0.08, 0, -0.06]}>
        {/* Label body. thetaStart = PI puts the centre of the label (u = 0.5) facing the camera. */}
        <mesh>
          <cylinderGeometry args={[R, R, BODY_H, 96, 1, true, Math.PI]} />
          <meshPhysicalMaterial map={texture} metalness={0.35} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        <mesh geometry={topGeo} position={[0, BODY_H / 2, 0]}>
          <meshStandardMaterial color="#d7dade" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={bottomGeo} position={[0, -BODY_H / 2, 0]}>
          <meshStandardMaterial color="#b9bcc2" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </Float>
  );
}

export default function CanScene({ sign }: { sign: ZodiacSign }) {
  return (
    <Canvas
      camera={{ position: [0, 0.1, 4.6], fov: 38 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      aria-label={`3D prototype can for ${sign.name}`}
      role="img"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[0, 1, 6]} intensity={1.4} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, 1, -2]} intensity={1.1} color="#9fb4ff" />
      <pointLight position={[0, -2, 2]} intensity={6} color="#f2b84b" />
      <Stars radius={40} depth={30} count={1500} factor={3} fade speed={0.6} />
      <Can sign={sign} />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} />
    </Canvas>
  );
}
