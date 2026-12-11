"use client";

import React, { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { MAGICAL_GIFTS, type GiftBoxTheme, type GiftItem } from "@/data/gifts";
import { SnowParticles } from "./SnowParticles";

interface TwelveGiftsCanvasProps {
  openedIds: number[];
  activeGiftId: number | null;
  onSelectGift: (gift: GiftItem) => void;
  lowQuality: boolean;
  reducedMotion: boolean;
  tabVisible: boolean;
}

const BOX_COLORS: Record<GiftBoxTheme, string> = {
  burgundy: "#6c182a",
  evergreen: "#143c2e",
  navy: "#132645",
  ivory: "#e8dfd0",
};

const RIBBON_COLORS: Record<GiftItem["ribbon"], string> = {
  gold: "#d8b778",
  burgundy: "#7e1d31",
  ivory: "#efe8da",
  navy: "#183055",
  evergreen: "#164635",
};

function GiftBox3D({
  gift,
  position,
  isOpened,
  isActive,
  onSelect,
  reducedMotion,
  isPortrait,
}: {
  gift: GiftItem;
  position: [number, number, number];
  isOpened: boolean;
  isActive: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
  isPortrait: boolean;
}) {
  const lidRef = useRef<THREE.Group | null>(null);
  const rootRef = useRef<THREE.Group | null>(null);
  const glowRef = useRef<THREE.Mesh | null>(null);

  const boxColor = BOX_COLORS[gift.theme];
  const ribbonColor = RIBBON_COLORS[gift.ribbon];

  const width = gift.shape === "rect" ? 1.0 : 0.84;
  const depth = gift.shape === "rect" ? 0.76 : 0.84;
  const height = 0.56;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (lidRef.current) {
      const targetY = isOpened ? 0.52 : 0.3;
      const targetRotX = isOpened ? -0.58 : 0;
      const targetZ = isOpened ? -0.22 : 0;
      const speed = reducedMotion ? 1 : Math.min(1, dt * 6);
      lidRef.current.position.y = THREE.MathUtils.lerp(
        lidRef.current.position.y,
        targetY,
        speed
      );
      lidRef.current.position.z = THREE.MathUtils.lerp(
        lidRef.current.position.z,
        targetZ,
        speed
      );
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetRotX,
        speed
      );
    }

    if (rootRef.current && !reducedMotion) {
      const targetHover = isActive ? 0.14 : 0;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        position[1] + targetHover,
        Math.min(1, dt * 6)
      );
    }

    if (glowRef.current && isOpened && !reducedMotion) {
      const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 3 + gift.id) * 0.15;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {gift.shape === "round" ? (
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.44, 0.44, height, 24]} />
          <meshStandardMaterial
            color={boxColor}
            roughness={gift.theme === "burgundy" ? 0.82 : 0.62}
            metalness={0.08}
          />
        </mesh>
      ) : (
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial
            color={boxColor}
            roughness={gift.theme === "burgundy" ? 0.82 : 0.62}
            metalness={0.08}
          />
        </mesh>
      )}

      {gift.shape !== "round" && (
        <>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.12, height + 0.01, depth + 0.02]} />
            <meshStandardMaterial color={ribbonColor} roughness={0.32} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[width + 0.02, height + 0.01, 0.12]} />
            <meshStandardMaterial color={ribbonColor} roughness={0.32} metalness={0.45} />
          </mesh>
        </>
      )}

      {isOpened && (
        <mesh ref={glowRef} position={[0, 0.24, 0]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshBasicMaterial color="#f6dca2" transparent opacity={0.78} />
        </mesh>
      )}

      <group ref={lidRef} position={[0, 0.3, 0]}>
        {gift.shape === "round" ? (
          <mesh castShadow>
            <cylinderGeometry args={[0.47, 0.47, 0.14, 24]} />
            <meshStandardMaterial color={boxColor} roughness={0.65} />
          </mesh>
        ) : (
          <mesh castShadow>
            <boxGeometry args={[width + 0.06, 0.14, depth + 0.06]} />
            <meshStandardMaterial color={boxColor} roughness={0.65} />
          </mesh>
        )}

        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[0.13, 0.025, gift.shape === "round" ? 0.92 : depth + 0.08]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[gift.shape === "round" ? 0.92 : width + 0.08, 0.025, 0.13]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.5} />
        </mesh>
        <mesh position={[-0.11, 0.14, 0]} rotation={[0, 0, 0.35]}>
          <torusGeometry args={[0.09, 0.028, 8, 16]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.26} metalness={0.5} />
        </mesh>
        <mesh position={[0.11, 0.14, 0]} rotation={[0, 0, -0.35]}>
          <torusGeometry args={[0.09, 0.028, 8, 16]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.26} metalness={0.5} />
        </mesh>
        {gift.hasWaxSeal && (
          <mesh position={[0.14, 0.09, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.075, 0.025, 16]} />
            <meshStandardMaterial color="#7d192b" roughness={0.35} metalness={0.2} />
          </mesh>
        )}
      </group>

      <Html position={[0, -0.38, 0.42]} center distanceFactor={isPortrait ? 11.5 : 9.5}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          aria-label={`فتح ${gift.label}`}
          className={`flex h-8 min-w-[32px] items-center justify-center border px-2 text-xs font-bold transition-transform active:scale-95 ${
            gift.id === 12
              ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea]"
              : isOpened
                ? "border-[#d8b778] bg-[#143c2e]/95 text-[#f0d7a2]"
                : "border-[#d8b778]/70 bg-[#071121]/92 text-[#f4f1ea] hover:bg-[#6c182a]"
          }`}
        >
          {isOpened ? "✓" : gift.id}
        </button>
      </Html>
    </group>
  );
}

function GiftsRig({
  openedIds,
  activeGiftId,
  onSelectGift,
  lowQuality,
  reducedMotion,
  tabVisible,
}: TwelveGiftsCanvasProps) {
  const { camera, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.92;
  const cols = isPortrait ? 3 : 4;
  const rows = isPortrait ? 4 : 3;

  useEffect(() => {
    if (isPortrait) {
      camera.position.set(0, 6.2, Math.min(8.6, 5.4 / Math.max(0.55, aspect)));
    } else {
      camera.position.set(0, 4.9, 6.2);
    }
    camera.lookAt(0, 0, 0);
  }, [aspect, camera, isPortrait]);

  return (
    <>
      <color attach="background" args={["#071222"]} />
      <fog attach="fog" args={["#071222", 12, 26]} />

      <ambientLight intensity={0.55} color="#c2d9ee" />
      <directionalLight position={[5, 8, 6]} intensity={1.15} color="#fff1d8" />
      <directionalLight position={[-5, 4, -4]} intensity={0.5} color="#8ac6e3" />
      <pointLight position={[0, 3.2, 1.5]} color="#f0d7a2" intensity={1.2} distance={12} />

      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 22]} />
        <meshStandardMaterial color="#0b172a" roughness={0.85} metalness={0.12} />
      </mesh>

      {MAGICAL_GIFTS.map((gift, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = (col - (cols - 1) / 2) * (isPortrait ? 1.38 : 1.52);
        const z = (row - (rows - 1) / 2) * (isPortrait ? 1.44 : 1.48);
        return (
          <GiftBox3D
            key={gift.id}
            gift={gift}
            position={[x, 0, z]}
            isOpened={openedIds.includes(gift.id)}
            isActive={activeGiftId === gift.id}
            onSelect={() => onSelectGift(gift)}
            reducedMotion={reducedMotion}
            isPortrait={isPortrait}
          />
        );
      })}

      <SnowParticles
        count={lowQuality ? 55 : 130}
        radius={6.5}
        height={5.5}
        yOffset={2.2}
        size={0.024}
        speed={0.32}
        paused={reducedMotion || !tabVisible}
      />

      <OrbitControls
        enablePan={false}
        minDistance={4.2}
        maxDistance={12}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.4}
        rotateSpeed={0.55}
      />
    </>
  );
}

export function TwelveGiftsCanvas(props: TwelveGiftsCanvasProps) {
  return (
    <Canvas
      dpr={props.lowQuality ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 4.9, 6.2], fov: 40 }}
      frameloop={props.tabVisible ? "always" : "never"}
      gl={{ antialias: !props.lowQuality, powerPreference: "high-performance" }}
    >
      <GiftsRig {...props} />
    </Canvas>
  );
}
