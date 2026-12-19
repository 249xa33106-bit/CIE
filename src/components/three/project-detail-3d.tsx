"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { CanvasWrapper } from "@/components/three/canvas-wrapper";

function DetailStage({
  projectName,
  teamName,
  category,
}: {
  projectName: string;
  teamName: string;
  category: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.25;
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      <mesh receiveShadow position={[0, -0.9, 0]}>
        <cylinderGeometry args={[2.5, 2.8, 0.2, 48]} />
        <meshStandardMaterial color="#304B8E" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.75, 0]}>
        <torusGeometry args={[2.2, 0.04, 16, 64]} />
        <meshStandardMaterial color="#83D7EA" roughness={0.25} metalness={0.5} />
      </mesh>

      <Float speed={1.4} floatIntensity={0.25} rotationIntensity={0.12}>
        <RoundedBox args={[3.4, 1.8, 0.14]} radius={0.06} position={[0, 0.35, 0]} castShadow>
          <meshStandardMaterial color="#F0EFE0" roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 1.0, 0.08]}>
          <planeGeometry args={[3.1, 0.3]} />
          <meshStandardMaterial color="#4688BD" />
        </mesh>
        <Text position={[0, 1.0, 0.09]} fontSize={0.11} color="#FFFFFF" anchorX="center" anchorY="middle">
          {category}
        </Text>
        <Text
          position={[0, 0.42, 0.09]}
          fontSize={0.2}
          maxWidth={2.9}
          color="#304B8E"
          anchorX="center"
          anchorY="middle"
        >
          {projectName}
        </Text>
        <Text position={[0, -0.15, 0.09]} fontSize={0.12} color="#4688BD" anchorX="center" anchorY="middle">
          {teamName}
        </Text>
      </Float>
    </group>
  );
}

export function ProjectDetail3D({
  projectName,
  teamName,
  category,
}: {
  projectName: string;
  teamName: string;
  category: string;
}) {
  return (
    <div className="h-64 w-full overflow-hidden rounded-xl border border-[#304B8E]/15 bg-[#F0EFE0] sm:h-80">
      <CanvasWrapper camera={{ position: [0, 0.6, 5.2], fov: 42 }}>
        <color attach="background" args={["#F0EFE0"]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} castShadow />
        <DetailStage projectName={projectName} teamName={teamName} category={category} />
        <Environment preset="city" />
      </CanvasWrapper>
    </div>
  );
}
