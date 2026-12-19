"use client";

import { Environment, Float, RoundedBox, Text } from "@react-three/drei";
import { CanvasWrapper } from "@/components/three/canvas-wrapper";

interface PodiumItem {
  project_name: string;
  team_name: string;
  college_name: string;
  votes: number;
}

function PodiumColumn({
  position,
  height,
  rank,
  color,
  item,
}: {
  position: [number, number, number];
  height: number;
  rank: string;
  color: string;
  item?: PodiumItem;
}) {
  return (
    <group position={position}>
      <RoundedBox args={[2.1, height, 1.5]} radius={0.06} position={[0, height / 2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </RoundedBox>
      <Text
        position={[0, height / 2, 0.78]}
        fontSize={0.36}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        {rank}
      </Text>
      {item && (
        <Float speed={1.5} floatIntensity={0.2} rotationIntensity={0.05}>
          <group position={[0, height + 0.85, 0]}>
            <RoundedBox args={[2.15, 1.05, 0.1]} radius={0.05} castShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </RoundedBox>
            <Text
              position={[0, 0.2, 0.06]}
              fontSize={0.13}
              maxWidth={1.9}
              color="#304B8E"
              anchorX="center"
              anchorY="middle"
            >
              {item.project_name}
            </Text>
            <Text
              position={[0, -0.12, 0.06]}
              fontSize={0.09}
              maxWidth={1.9}
              color="#4688BD"
              anchorX="center"
              anchorY="middle"
            >
              {`${item.team_name} • ${item.votes} votes`}
            </Text>
          </group>
        </Float>
      )}
    </group>
  );
}

export function ResultsPodium3D({ topThree }: { topThree: PodiumItem[] }) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  return (
    <div className="h-80 w-full overflow-hidden rounded-xl border border-[#304B8E]/20 bg-[#F0EFE0] sm:h-96">
      <CanvasWrapper camera={{ position: [0, 2.6, 8.2], fov: 42 }}>
        <color attach="background" args={["#F0EFE0"]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 8, 5]} intensity={1.3} castShadow />
        <pointLight position={[0, 5, 2]} intensity={0.8} color="#83D7EA" />

        <group position={[0, -1.2, 0]}>
          <PodiumColumn position={[-2.4, 0, 0]} height={1.45} rank="#2" color="#4688BD" item={second} />
          <PodiumColumn position={[0, 0, 0.2]} height={2.1} rank="#1" color="#304B8E" item={first} />
          <PodiumColumn position={[2.4, 0, 0]} height={1.1} rank="#3" color="#83D7EA" item={third} />
        </group>

        <Environment preset="city" />
      </CanvasWrapper>
    </div>
  );
}
