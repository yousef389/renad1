"use client";

import React, { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { VILLAGE_HOTSPOTS, type VillageHotspot } from "@/data/village";
import { SnowParticles } from "./SnowParticles";

interface ChristmasVillageCanvasProps {
  selectedHotspot: VillageHotspot | null;
  discoveredIds: string[];
  onSelectHotspot: (spot: VillageHotspot) => void;
  lowQuality: boolean;
  reducedMotion: boolean;
  tabVisible: boolean;
}

function MovingVillageTrain({ paused }: { paused: boolean }) {
  const engineRef = useRef<THREE.Group | null>(null);
  const car1Ref = useRef<THREE.Group | null>(null);
  const car2Ref = useRef<THREE.Group | null>(null);
  const angleRef = useRef(2.2);

  const placeOnTrack = (group: THREE.Group | null, angle: number) => {
    if (!group) return;
    const rx = 2.95;
    const rz = 2.45;
    const x = Math.cos(angle) * rx;
    const z = Math.sin(angle) * rz;
    const dx = -Math.sin(angle) * rx;
    const dz = Math.cos(angle) * rz;
    group.position.set(x, 0.28, z);
    group.rotation.y = Math.atan2(dx, dz);
  };

  useFrame((_, delta) => {
    if (!paused) {
      angleRef.current += Math.min(delta, 0.05) * 0.28;
    }
    placeOnTrack(engineRef.current, angleRef.current);
    placeOnTrack(car1Ref.current, angleRef.current - 0.24);
    placeOnTrack(car2Ref.current, angleRef.current - 0.46);
  });

  return (
    <group>
      {/* Oval railway track */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[2.95, 2.45, 1]}>
        <torusGeometry args={[1, 0.04, 8, 72]} />
        <meshStandardMaterial color="#4c382a" roughness={0.65} metalness={0.55} />
      </mesh>

      {/* Deep evergreen steam locomotive */}
      <group ref={engineRef}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.26, 0.22, 0.44]} />
          <meshStandardMaterial color="#123a2c" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.24, -0.1]}>
          <boxGeometry args={[0.28, 0.2, 0.2]} />
          <meshStandardMaterial color="#6c182a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.3, 0.14]}>
          <cylinderGeometry args={[0.045, 0.055, 0.16, 12]} />
          <meshStandardMaterial color="#1f252c" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.22, 0.23]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#ffe09c" />
        </mesh>
      </group>

      {/* Wooden passenger carriages */}
      {[car1Ref, car2Ref].map((refObj, idx) => (
        <group key={idx} ref={refObj}>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.24, 0.22, 0.36]} />
            <meshStandardMaterial color="#5c361e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.26, 0.04, 0.38]} />
            <meshStandardMaterial color="#edf3f9" roughness={0.85} />
          </mesh>
          <mesh position={[0.125, 0.17, 0]}>
            <planeGeometry args={[0.24, 0.09]} />
            <meshBasicMaterial color="#ffca74" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-0.125, 0.17, 0]}>
            <planeGeometry args={[0.24, 0.09]} />
            <meshBasicMaterial color="#ffca74" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ChimneySmoke({ paused }: { paused: boolean }) {
  const puffsRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (!puffsRef.current || paused) return;
    const t = state.clock.elapsedTime;
    puffsRef.current.children.forEach((child, i) => {
      const cycle = ((t * 0.4 + i * 0.25) % 1);
      child.position.y = cycle * 1.1;
      child.position.x = Math.sin(t + i) * 0.12 * cycle;
      child.scale.setScalar(0.55 + cycle * 0.9);
    });
  });

  return (
    <group ref={puffsRef} position={[2.8, 1.95, -0.7]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#c8d6e6" transparent opacity={0.28} />
        </mesh>
      ))}
    </group>
  );
}

function VillageWorld({
  selectedHotspot,
  discoveredIds,
  onSelectHotspot,
  lowQuality,
  reducedMotion,
  tabVisible,
}: ChristmasVillageCanvasProps) {
  const { camera } = useThree();
  const controlsRef = useRef<{ target: THREE.Vector3; update: () => void } | null>(
    null
  );

  useEffect(() => {
    const destPos = selectedHotspot
      ? selectedHotspot.cameraPos
      : ([0, 4.3, 8.6] as [number, number, number]);
    const destTarget = selectedHotspot
      ? selectedHotspot.cameraTarget
      : ([0, 0.7, 0] as [number, number, number]);

    if (reducedMotion) {
      camera.position.set(...destPos);
      if (controlsRef.current) {
        controlsRef.current.target.set(...destTarget);
        controlsRef.current.update();
      }
      return;
    }

    const t1 = gsap.to(camera.position, {
      x: destPos[0],
      y: destPos[1],
      z: destPos[2],
      duration: 1.25,
      ease: "power2.inOut",
    });

    let t2: gsap.core.Tween | null = null;
    if (controlsRef.current) {
      t2 = gsap.to(controlsRef.current.target, {
        x: destTarget[0],
        y: destTarget[1],
        z: destTarget[2],
        duration: 1.25,
        ease: "power2.inOut",
        onUpdate: () => controlsRef.current?.update(),
      });
    }

    return () => {
      t1.kill();
      t2?.kill();
    };
  }, [camera, reducedMotion, selectedHotspot]);

  const firPositions: [number, number, number, number][] = [
    [-3.7, 0.2, -1.8, 1.15],
    [-3.1, 0.2, -2.5, 1.3],
    [-2.0, 0.2, -2.9, 1.05],
    [-0.9, 0.2, -3.1, 0.9],
    [1.2, 0.2, -2.7, 1.05],
    [3.6, 0.2, -1.6, 1.2],
    [3.8, 0.2, 0.3, 1.0],
    [3.2, 0.2, 1.7, 0.9],
    [-3.8, 0.2, 0.5, 1.1],
    [-3.3, 0.2, 2.0, 0.95],
  ];

  const lanternPositions: [number, number, number][] = [
    [-1.45, 0.22, -1.35],
    [-1.4, 0.22, 1.25],
    [1.1, 0.22, -1.1],
    [2.75, 0.22, 1.2],
  ];

  return (
    <>
      <color attach="background" args={["#071223"]} />
      <fog attach="fog" args={["#071223", 10, 26]} />

      <ambientLight intensity={0.44} color="#8db9de" />
      <directionalLight position={[6, 9, 6]} intensity={1.1} color="#dceeff" />
      <directionalLight position={[-6, 4, -5]} intensity={0.45} color="#76c5b8" />

      {/* Midnight water plane around island */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[24, 48]} />
        <meshStandardMaterial color="#0b1d33" roughness={0.22} metalness={0.62} />
      </mesh>

      {/* Snow-covered village island */}
      <mesh position={[0, -0.1, 0]} scale={[1.15, 0.3, 0.96]}>
        <cylinderGeometry args={[4.4, 4.9, 1.5, 48]} />
        <meshStandardMaterial color="#3c4b5e" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.14, 0]} scale={[1.14, 0.15, 0.95]}>
        <sphereGeometry args={[4.35, 40, 20]} />
        <meshStandardMaterial color="#ebf1f8" roughness={0.86} />
      </mesh>

      {/* Giant central Christmas tree */}
      <group position={[0, 0.2, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.5, 12]} />
          <meshStandardMaterial color="#4a2e1b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <coneGeometry args={[1.05, 1.3, 18]} />
          <meshStandardMaterial color="#123a2c" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <coneGeometry args={[0.82, 1.15, 18]} />
          <meshStandardMaterial color="#164635" roughness={0.76} />
        </mesh>
        <mesh position={[0, 2.24, 0]}>
          <coneGeometry args={[0.55, 0.92, 18]} />
          <meshStandardMaterial color="#1b533f" roughness={0.74} />
        </mesh>
        {/* Star topper */}
        <mesh position={[0, 2.78, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#f6e0ab" />
        </mesh>
        {/* Ornaments */}
        {[
          [0.55, 0.85, 0.45],
          [-0.52, 0.92, 0.42],
          [0.44, 1.48, 0.38],
          [-0.42, 1.55, 0.35],
          [0.26, 2.02, 0.28],
          [-0.25, 2.08, -0.22],
          [0.52, 1.02, -0.42],
          [-0.48, 1.32, -0.38],
        ].map(([ox, oy, oz], i) => (
          <mesh key={i} position={[ox, oy, oz]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#8f2339" : "#e3c380"}
              emissive={i % 2 === 0 ? "#4a0f1c" : "#d8b778"}
              emissiveIntensity={0.65}
              metalness={0.5}
              roughness={0.25}
            />
          </mesh>
        ))}
        <pointLight position={[0, 1.8, 0.8]} color="#ffd995" intensity={2.6} distance={6.5} />
      </group>

      {/* Cozy timber cabin */}
      <group position={[2.45, 0.22, -0.6]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[1.45, 1.0, 1.15]} />
          <meshStandardMaterial color="#5b3a23" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.32, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.22, 0.9, 4]} />
          <meshStandardMaterial color="#edf3fa" roughness={0.78} />
        </mesh>
        {/* Warm amber glowing windows & door */}
        <mesh position={[-0.38, 0.52, 0.585]}>
          <planeGeometry args={[0.28, 0.32]} />
          <meshBasicMaterial color="#ffca72" />
        </mesh>
        <mesh position={[0.38, 0.52, 0.585]}>
          <planeGeometry args={[0.28, 0.32]} />
          <meshBasicMaterial color="#ffca72" />
        </mesh>
        <mesh position={[0, 0.42, 0.585]}>
          <planeGeometry args={[0.28, 0.54]} />
          <meshStandardMaterial color="#3c2415" roughness={0.85} />
        </mesh>
        {/* Stone chimney */}
        <mesh position={[0.42, 1.55, -0.15]}>
          <boxGeometry args={[0.25, 0.55, 0.25]} />
          <meshStandardMaterial color="#5d646f" roughness={0.92} />
        </mesh>
        <pointLight position={[0, 0.65, 1.0]} color="#ffc36d" intensity={2.2} distance={4.8} />
      </group>
      <ChimneySmoke paused={reducedMotion || !tabVisible} />

      {/* Frozen pond */}
      <mesh position={[1.45, 0.24, 1.48]} rotation={[-Math.PI / 2, 0, 0.2]} scale={[1.25, 0.85, 1]}>
        <circleGeometry args={[0.92, 32]} />
        <meshStandardMaterial
          color="#7cb7d4"
          roughness={0.1}
          metalness={0.68}
          emissive="#1a4057"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Miniature moving train */}
      <MovingVillageTrain paused={reducedMotion || !tabVisible} />

      {/* Snow-covered fir trees */}
      {firPositions.map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 0.32, 8]} />
            <meshStandardMaterial color="#40291a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <coneGeometry args={[0.45, 0.9, 10]} />
            <meshStandardMaterial color="#123428" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <coneGeometry args={[0.32, 0.68, 10]} />
            <meshStandardMaterial color="#dce6f1" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Warm brass lanterns */}
      {lanternPositions.map(([lx, ly, lz], i) => (
        <group key={i} position={[lx, ly, lz]}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.025, 0.032, 0.56, 8]} />
            <meshStandardMaterial color="#252c36" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshBasicMaterial color="#ffd88f" />
          </mesh>
          {!lowQuality && (
            <pointLight position={[0, 0.62, 0]} color="#ffc971" intensity={0.75} distance={2.6} />
          )}
        </group>
      ))}

      {/* Distant mountains & subtle aurora ribbon */}
      {[
        [-8, 0.5, -10, 4.5, 3.6],
        [-2.5, 0.4, -12, 5.2, 3.0],
        [4.5, 0.5, -11, 5.0, 3.8],
        [10, 0.4, -9.5, 4.2, 3.1],
      ].map(([mx, my, mz, mw, mh], i) => (
        <mesh key={i} position={[mx, my, mz]}>
          <coneGeometry args={[mw, mh, 6]} />
          <meshStandardMaterial color="#112138" roughness={0.95} />
        </mesh>
      ))}

      <mesh position={[0, 4.6, -12]} rotation={[0.12, 0, -0.06]}>
        <planeGeometry args={[18, 2.8]} />
        <meshBasicMaterial color="#4ca7a1" transparent opacity={0.14} />
      </mesh>

      {/* Instanced snowfall */}
      <SnowParticles
        count={lowQuality ? 95 : 220}
        radius={7.5}
        height={6.5}
        yOffset={2.6}
        size={0.03}
        speed={0.42}
        paused={reducedMotion || !tabVisible}
      />

      {/* Interactive 3D Touch/Mouse Hotspots */}
      {VILLAGE_HOTSPOTS.map((spot) => {
        const visited = discoveredIds.includes(spot.id);
        const isSelected = selectedHotspot?.id === spot.id;
        return (
          <Html
            key={spot.id}
            position={spot.position3D}
            center
            distanceFactor={10}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => onSelectHotspot(spot)}
              className={`group flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-transform active:scale-95 ${
                isSelected
                  ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea] scale-110"
                  : visited
                    ? "border-[#d8b778]/70 bg-[#0d2720]/92 text-[#f0d7a2]"
                    : "border-[#d8b778]/85 bg-[#071121]/92 text-[#f4f1ea] hover:bg-[#6c182a]/90"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  visited ? "bg-[#f0d7a2]" : "bg-[#8ac6e3] animate-pulse"
                }`}
              />
              <span>{spot.label}</span>
            </button>
          </Html>
        );
      })}

      <OrbitControls
        ref={controlsRef as never}
        enablePan={false}
        minDistance={3.4}
        maxDistance={11.5}
        minPolarAngle={Math.PI / 5.5}
        maxPolarAngle={Math.PI / 2.25}
        rotateSpeed={0.6}
      />
    </>
  );
}

export function ChristmasVillageCanvas(props: ChristmasVillageCanvasProps) {
  return (
    <Canvas
      dpr={props.lowQuality ? [1, 1.25] : [1, 1.8]}
      camera={{ position: [0, 4.3, 8.6], fov: 42 }}
      frameloop={props.tabVisible ? "always" : "never"}
      gl={{ antialias: !props.lowQuality, powerPreference: "high-performance" }}
    >
      <VillageWorld {...props} />
    </Canvas>
  );
}
