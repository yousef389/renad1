"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SnowParticlesProps {
  count?: number;
  radius?: number;
  height?: number;
  yOffset?: number;
  size?: number;
  speed?: number;
  color?: string;
  insideSphereRadius?: number;
  paused?: boolean;
}

export function SnowParticles({
  count = 180,
  radius = 8,
  height = 7,
  yOffset = 0,
  size = 0.032,
  speed = 0.45,
  color = "#f4f7fb",
  insideSphereRadius,
  paused = false,
}: SnowParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const list: {
      x: number;
      y: number;
      z: number;
      vy: number;
      phase: number;
      scale: number;
    }[] = [];

    // Deterministic seeded LCG for clean reproducible layout
    let seed = 12122026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      let x = (rand() - 0.5) * 2 * radius;
      let y = (rand() - 0.5) * height + yOffset;
      let z = (rand() - 0.5) * 2 * radius;

      if (insideSphereRadius) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = Math.cbrt(rand()) * (insideSphereRadius * 0.88);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = Math.max(-0.25, r * Math.cos(phi)) + yOffset;
        z = r * Math.sin(phi) * Math.sin(theta);
      }

      list.push({
        x,
        y,
        z,
        vy: speed * (0.55 + rand() * 0.75),
        phase: rand() * Math.PI * 2,
        scale: 0.55 + rand() * 0.9,
      });
    }
    return list;
  }, [count, height, insideSphereRadius, radius, speed, yOffset]);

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

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.vy * dt;
      const driftX = Math.sin(t * 0.7 + p.phase) * 0.08 * dt;
      const driftZ = Math.cos(t * 0.6 + p.phase) * 0.08 * dt;
      p.x += driftX;
      p.z += driftZ;

      if (insideSphereRadius) {
        const dy = p.y - yOffset;
        const distSq = p.x * p.x + dy * dy + p.z * p.z;
        if (p.y < yOffset - 0.35 || distSq > (insideSphereRadius * 0.92) ** 2) {
          const angle = p.phase + t * 0.3;
          const r = (0.15 + ((i * 0.618) % 0.75)) * insideSphereRadius * 0.72;
          p.x = Math.cos(angle) * r;
          p.z = Math.sin(angle) * r;
          p.y = yOffset + Math.sqrt(Math.max(0.05, (insideSphereRadius * 0.84) ** 2 - r * r));
        }
      } else if (p.y < yOffset - height * 0.5) {
        p.y = yOffset + height * 0.5;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[size, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.82} />
    </instancedMesh>
  );
}
