"use client";

import React, { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { SnowParticles } from "./SnowParticles";

interface SnowGlobeCanvasProps {
  entering: boolean;
  lowQuality: boolean;
  reducedMotion: boolean;
  tabVisible: boolean;
}

function MiniatureVillageInside({ paused }: { paused: boolean }) {
  const trainAngleRef = useRef(0);
  const trainGroupRef = useRef<THREE.Group | null>(null);
  const starRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    if (paused) return;
    trainAngleRef.current += Math.min(delta, 0.05) * 0.42;
    if (trainGroupRef.current) {
      const a = trainAngleRef.current;
      const rx = 1.05;
      const rz = 0.85;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      trainGroupRef.current.position.set(x, -0.18, z);
      trainGroupRef.current.rotation.y = -a;
    }
    if (starRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.08;
      starRef.current.scale.setScalar(pulse);
    }
  });

  const pines: [number, number, number, number][] = [
    [-0.95, -0.05, -0.55, 0.55],
    [-0.65, -0.05, -0.82, 0.65],
    [-0.25, -0.05, -0.92, 0.52],
    [0.95, -0.05, -0.45, 0.58],
    [0.85, -0.05, 0.45, 0.48],
    [-1.08, -0.05, 0.15, 0.5],
  ];

  return (
    <group position={[0, -0.18, 0]}>
      {/* Snow mound floor inside globe */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[1.48, 1.38, 0.34, 48]} />
        <meshStandardMaterial color="#e8eef6" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.18, 0]} scale={[1, 0.16, 1]}>
        <sphereGeometry args={[1.46, 36, 20]} />
        <meshStandardMaterial color="#f4f7fb" roughness={0.88} />
      </mesh>

      {/* Frozen pond */}
      <mesh position={[0.38, -0.12, 0.46]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <circleGeometry args={[0.38, 28]} />
        <meshStandardMaterial
          color="#7db7d4"
          roughness={0.12}
          metalness={0.65}
          emissive="#1a435a"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Curved miniature railway ring */}
      <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.85, 1]}>
        <torusGeometry args={[1, 0.022, 8, 56]} />
        <meshStandardMaterial color="#4a372a" roughness={0.6} metalness={0.5} />
      </mesh>

      {/* Tiny moving train */}
      <group ref={trainGroupRef} position={[1.05, -0.18, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.14, 0.12, 0.22]} />
          <meshStandardMaterial color="#153c2f" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.15, 0.05]}>
          <cylinderGeometry args={[0.025, 0.03, 0.09, 10]} />
          <meshStandardMaterial color="#c9a562" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.08, -0.22]}>
          <boxGeometry args={[0.13, 0.11, 0.18]} />
          <meshStandardMaterial color="#6c182a" roughness={0.5} />
        </mesh>
      </group>

      {/* Central miniature Christmas tree */}
      <group position={[0, -0.12, -0.05]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.22, 10]} />
          <meshStandardMaterial color="#4a2e1b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <coneGeometry args={[0.45, 0.56, 14]} />
          <meshStandardMaterial color="#143b2d" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <coneGeometry args={[0.35, 0.48, 14]} />
          <meshStandardMaterial color="#184636" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <coneGeometry args={[0.23, 0.38, 14]} />
          <meshStandardMaterial color="#1d513e" roughness={0.72} />
        </mesh>
        {/* Warm champagne fairy lights */}
        {[
          [0.24, 0.32, 0.22],
          [-0.25, 0.38, 0.2],
          [0.18, 0.58, 0.2],
          [-0.18, 0.64, 0.17],
          [0.11, 0.82, 0.14],
          [-0.1, 0.85, -0.12],
          [0.22, 0.42, -0.22],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#8f2339" : "#f5dca4"} />
          </mesh>
        ))}
        {/* Star topper */}
        <mesh ref={starRef} position={[0, 1.15, 0]}>
          <octahedronGeometry args={[0.08, 0]} />
          <meshBasicMaterial color="#f6e0ab" />
        </mesh>
        <pointLight position={[0, 0.75, 0.3]} color="#ffd995" intensity={1.8} distance={3.5} />
      </group>

      {/* Cozy timber cabin */}
      <group position={[0.62, -0.14, -0.18]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.52, 0.34, 0.42]} />
          <meshStandardMaterial color="#593a24" roughness={0.85} />
        </mesh>
        {/* Snow roof */}
        <mesh position={[0, 0.45, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.45, 0.34, 4]} />
          <meshStandardMaterial color="#eef3f9" roughness={0.78} />
        </mesh>
        {/* Warm amber windows */}
        <mesh position={[-0.13, 0.17, 0.215]}>
          <planeGeometry args={[0.1, 0.11]} />
          <meshBasicMaterial color="#ffca72" />
        </mesh>
        <mesh position={[0.13, 0.17, 0.215]}>
          <planeGeometry args={[0.1, 0.11]} />
          <meshBasicMaterial color="#ffca72" />
        </mesh>
        {/* Stone chimney */}
        <mesh position={[0.16, 0.56, -0.05]}>
          <boxGeometry args={[0.09, 0.22, 0.09]} />
          <meshStandardMaterial color="#5a6069" roughness={0.9} />
        </mesh>
        <pointLight position={[0, 0.22, 0.32]} color="#ffbe63" intensity={1.4} distance={2.2} />
      </group>

      {/* Surrounding miniature snow-dusted pines */}
      {pines.map(([px, py, pz, s], i) => (
        <group key={i} position={[px, py, pz]} scale={s}>
          <mesh position={[0, 0.18, 0]}>
            <coneGeometry args={[0.3, 0.55, 10]} />
            <meshStandardMaterial color="#123428" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <coneGeometry args={[0.22, 0.42, 10]} />
            <meshStandardMaterial color="#dce6f0" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlobeRig({
  entering,
  lowQuality,
  reducedMotion,
  tabVisible,
}: SnowGlobeCanvasProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!entering) return;
    if (reducedMotion) {
      camera.position.set(0, 0.35, 1.5);
      return;
    }
    const tween = gsap.to(camera.position, {
      x: 0,
      y: 0.28,
      z: 1.1,
      duration: 2.1,
      ease: "power2.inOut",
    });
    return () => {
      tween.kill();
    };
  }, [camera, entering, reducedMotion]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion || !tabVisible || entering) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.16;
  });

  return (
    <>
      <color attach="background" args={["#060f1e"]} />
      <fog attach="fog" args={["#060f1e", 6, 16]} />

      <ambientLight intensity={0.42} color="#8bb5d9" />
      <directionalLight position={[4, 6, 5]} intensity={1.15} color="#dbeeff" />
      <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#f0d7a2" />

      <group ref={groupRef} position={[0, -0.05, 0]}>
        <MiniatureVillageInside paused={reducedMotion || !tabVisible} />

        {/* Fine snow floating inside the globe */}
        <SnowParticles
          count={lowQuality ? 75 : 170}
          insideSphereRadius={1.58}
          yOffset={0.22}
          size={0.022}
          speed={0.28}
          paused={reducedMotion || !tabVisible}
        />

        {/* Glass dome */}
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[1.66, lowQuality ? 32 : 56, lowQuality ? 24 : 42]} />
          <meshPhysicalMaterial
            color="#d8ecfa"
            transparent
            opacity={0.2}
            roughness={0.06}
            metalness={0.08}
            reflectivity={0.95}
            clearcoat={1}
            clearcoatRoughness={0.06}
            depthWrite={false}
          />
        </mesh>

        {/* Subtle rim specular ring */}
        <mesh position={[0, -0.78, 0]}>
          <cylinderGeometry args={[1.42, 1.56, 0.56, 48]} />
          <meshStandardMaterial color="#2e1d13" roughness={0.42} metalness={0.18} />
        </mesh>
        {/* Upper champagne-gold trim ring */}
        <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.41, 0.032, 12, 56]} />
          <meshStandardMaterial color="#d8b778" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Lower champagne-gold trim ring */}
        <mesh position={[0, -0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.028, 12, 56]} />
          <meshStandardMaterial color="#c7a15d" metalness={0.85} roughness={0.26} />
        </mesh>
      </group>

      {/* Subtle icy-blue aurora arc behind globe */}
      <mesh position={[0, 1.9, -4.5]} rotation={[0.15, 0, 0.08]}>
        <planeGeometry args={[11, 2.2]} />
        <meshBasicMaterial color="#4ca7a1" transparent opacity={0.1} />
      </mesh>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.7}
        maxPolarAngle={Math.PI / 1.95}
        rotateSpeed={0.55}
        enabled={!entering}
      />
    </>
  );
}

export function SnowGlobeCanvas(props: SnowGlobeCanvasProps) {
  return (
    <Canvas
      dpr={props.lowQuality ? [1, 1.25] : [1, 1.8]}
      camera={{ position: [0, 0.35, 5.15], fov: 38 }}
      frameloop={props.tabVisible ? "always" : "never"}
      gl={{ antialias: !props.lowQuality, powerPreference: "high-performance" }}
    >
      <GlobeRig {...props} />
    </Canvas>
  );
}
