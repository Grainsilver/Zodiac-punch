"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Stars, useTexture } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

// One universal can for all 12 signs, wrapped in the official Zodiac Punch label
// (public/can-label.jpg, made from the founder's launch design).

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

type CanProps = {
  /** Sway by itself (website). Off for the mockup renderer, which sets the angle directly. */
  autoRotate?: boolean;
  angle?: number;
};

function Can({ autoRotate = true, angle = 0 }: CanProps) {
  const ref = useRef<THREE.Group>(null);
  const topGeo = useEndGeometry(true);
  const bottomGeo = useEndGeometry(false);
  // useTexture's onLoad callback is the supported place to configure the texture.
  const label = useTexture("/can-label.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  // Gentle sway that keeps the front of the label in view (drag still turns it fully).
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = autoRotate ? Math.sin(clock.elapsedTime * 0.45) * 0.7 : angle;
  });

  return (
    <group ref={ref} rotation={[0.06, 0, -0.04]}>
      {/* thetaStart = PI puts the centre of the label (u = 0.5) facing the camera. */}
      <mesh>
        <cylinderGeometry args={[R, R, BODY_H, 128, 1, true, Math.PI]} />
        <meshPhysicalMaterial map={label} metalness={0.25} roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh geometry={topGeo} position={[0, BODY_H / 2, 0]}>
        <meshStandardMaterial color="#d7dade" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={bottomGeo} position={[0, -BODY_H / 2, 0]}>
        <meshStandardMaterial color="#b9bcc2" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function CanLights() {
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[0, 1, 6]} intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={0.8} />
      <directionalLight position={[-4, 1, -2]} intensity={0.6} color="#9fb4ff" />
      <pointLight position={[0, -2, 2]} intensity={2} color="#f2b84b" />
    </>
  );
}

export { Can };

export default function CanScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.1, 4.6], fov: 38 }}
      dpr={[1, 1.75]}
      flat
      gl={{ antialias: true, alpha: true }}
      aria-label="3D mockup of the Zodiac Punch can"
      role="img"
    >
      <CanLights />
      <Stars radius={40} depth={30} count={1500} factor={3} fade speed={0.6} />
      <Suspense fallback={null}>
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
          <Can />
        </Float>
      </Suspense>
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} />
    </Canvas>
  );
}
