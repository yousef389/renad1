"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SnowParticles } from "./SnowParticles";

interface NorthernLightsCanvasProps {
  lowQuality: boolean;
  reducedMotion: boolean;
  tabVisible: boolean;
}

function GoldenHorizonMotes({
  count,
  paused,
}: {
  count: number;
  paused: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(() => {
    let seed = 20261212;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    return Array.from({ length: count }, () => ({
      x: (rand() - 0.5) * 9,
      y: -1.6 + rand() * 3.2,
      z: -2.5 + rand() * 2.5,
      vy: 0.12 + rand() * 0.16,
      phase: rand() * Math.PI * 2,
      scale: 0.5 + rand() * 0.9,
    }));
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    return () => {
      if (mesh) {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    };
  }, []);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh || paused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      if (m.y > 2.2) m.y = -1.6;
      dummy.position.set(m.x + Math.sin(t * 0.6 + m.phase) * 0.18, m.y, m.z);
      const fade = Math.sin(((m.y + 1.6) / 3.8) * Math.PI);
      dummy.scale.setScalar(m.scale * Math.max(0.15, fade));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.028, 6, 6]} />
      <meshBasicMaterial color="#f0d7a2" transparent opacity={0.72} />
    </instancedMesh>
  );
}

export function NorthernLightsCanvas({
  lowQuality,
  reducedMotion,
  tabVisible,
}: NorthernLightsCanvasProps) {
  return (
    <Canvas
      dpr={lowQuality ? [1, 1.25] : [1, 1.6]}
      camera={{ position: [0, 0.2, 5.4], fov: 44 }}
      frameloop={tabVisible ? "always" : "never"}
      gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
    >
      <SnowParticles
        count={lowQuality ? 55 : 130}
        radius={7}
        height={6}
        yOffset={0.2}
        size={0.022}
        speed={0.28}
        paused={reducedMotion || !tabVisible}
      />
      <GoldenHorizonMotes
        count={lowQuality ? 26 : 56}
        paused={reducedMotion || !tabVisible}
      />
    </Canvas>
  );
}
