"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Environment, ContactShadows, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { CanvasWrapper } from "@/components/three/canvas-wrapper";

function PavilionArchitecture() {
  const groupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    // Subtle mouse-responsive parallax
    const targetRotY = pointer.x * 0.12;
    const targetRotX = -pointer.y * 0.05;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 2.5)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 2.5)
    );
    // Gentle breathing
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  return (
    <group ref={groupRef} position={[1.8, -0.3, 0]}>
      {/* Pavilion Base Plinth */}
      <mesh receiveShadow position={[0, -1.2, 0]}>
        <cylinderGeometry args={[3.4, 3.7, 0.25, 48]} />
        <meshStandardMaterial color="#304B8E" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh receiveShadow position={[0, -1.03, 0]}>
        <cylinderGeometry args={[2.9, 3.1, 0.12, 48]} />
        <meshStandardMaterial color="#F0EFE0" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Architectural Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.3, 0]}>
        <torusGeometry args={[2.6, 0.045, 16, 64]} />
        <meshStandardMaterial color="#83D7EA" roughness={0.25} metalness={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0.18, 0]} position={[0, 0.3, 0]}>
        <torusGeometry args={[3.05, 0.03, 16, 64]} />
        <meshStandardMaterial color="#4688BD" roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Central 3D IGNITE 2027 Identity Core */}
      <Float speed={1.5} rotationIntensity={0.35} floatIntensity={0.35}>
        <group position={[0, 0.45, 0]}>
          <mesh castShadow>
            <octahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color="#4688BD"
              roughness={0.2}
              metalness={0.65}
            />
          </mesh>
          <mesh scale={1.18}>
            <octahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color="#83D7EA"
              wireframe
              transparent
              opacity={0.55}
            />
          </mesh>
          <Text
            position={[0, -1.25, 0.9]}
            fontSize={0.24}
            color="#304B8E"
            anchorX="center"
            anchorY="middle"
          >
            IGNITE 2027
          </Text>
        </group>
      </Float>

      {/* Suspended Project Display Panels */}
      {[
        { pos: [-2.1, 0.5, 0.8] as [number, number, number], rot: [0, 0.45, 0] as [number, number, number], color: "#83D7EA" },
        { pos: [2.1, 0.75, 0.7] as [number, number, number], rot: [0, -0.45, 0] as [number, number, number], color: "#4688BD" },
        { pos: [0.1, 1.55, -1.5] as [number, number, number], rot: [0.1, 0, 0] as [number, number, number], color: "#304B8E" },
      ].map((panel, i) => (
        <Float key={i} speed={1.2 + i * 0.2} floatIntensity={0.25} rotationIntensity={0.1}>
          <group position={panel.pos} rotation={panel.rot}>
            <RoundedBox args={[1.15, 0.78, 0.06]} radius={0.04} castShadow>
              <meshStandardMaterial color="#F0EFE0" roughness={0.35} metalness={0.1} />
            </RoundedBox>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.0, 0.62]} />
              <meshStandardMaterial color={panel.color} roughness={0.3} metalness={0.2} />
            </mesh>
          </group>
        </Float>
      ))}
    </group>
  );
}

export function HeroPavilionScene() {
  return (
    <CanvasWrapper
      camera={{ position: [0, 1.4, 7.2], fov: 42 }}
      className="h-full w-full"
    >
      <color attach="background" args={["#F0EFE0"]} />
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 3, -3]} intensity={0.6} color="#83D7EA" />
      <PavilionArchitecture />
      <ContactShadows
        position={[1.8, -1.55, 0]}
        opacity={0.3}
        scale={10}
        blur={2.2}
        far={4}
        color="#304B8E"
      />
      <Environment preset="city" />
    </CanvasWrapper>
  );
}
