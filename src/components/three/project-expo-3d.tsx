"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import Link from "next/link";
import { Project } from "@/types/database";
import { CanvasWrapper } from "@/components/three/canvas-wrapper";
import { Button } from "@/components/ui/button";

interface BoothProps {
  project: Project;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: (project: Project, pos: [number, number, number]) => void;
}

function ProjectBooth({ project, position, isSelected, onSelect }: BoothProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = hovered || isSelected ? 0.14 : 0;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 6)
    );
  });

  const accentColor = isSelected ? "#83D7EA" : hovered ? "#4688BD" : "#304B8E";

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project, position);
      }}
    >
      {/* Booth Base */}
      <RoundedBox args={[2.1, 0.22, 1.5]} radius={0.05} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#304B8E" roughness={0.4} metalness={0.2} />
      </RoundedBox>

      {/* Display Backboard */}
      <RoundedBox args={[1.95, 1.55, 0.1]} radius={0.04} position={[0, 0.9, -0.55]} castShadow>
        <meshStandardMaterial color="#F0EFE0" roughness={0.4} metalness={0.05} />
      </RoundedBox>

      {/* Accent Header Strip */}
      <mesh position={[0, 1.55, -0.49]}>
        <planeGeometry args={[1.85, 0.22]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} />
      </mesh>

      {/* Project Title */}
      <Text
        position={[0, 1.15, -0.48]}
        fontSize={0.13}
        maxWidth={1.7}
        color="#304B8E"
        anchorX="center"
        anchorY="middle"
      >
        {project.project_name}
      </Text>

      {/* Team & College */}
      <Text
        position={[0, 0.72, -0.48]}
        fontSize={0.085}
        maxWidth={1.7}
        color="#4688BD"
        anchorX="center"
        anchorY="middle"
      >
        {`${project.team_name}\n${project.college_name}`}
      </Text>

      {/* Category Pill */}
      <Text
        position={[0, 1.55, -0.47]}
        fontSize={0.075}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        {project.category}
      </Text>

      {/* Interactive Floating Info Panel when selected */}
      {isSelected && (
        <Html position={[0, 2.25, 0]} center distanceFactor={8}>
          <div className="w-64 rounded-xl border border-[#4688BD]/40 bg-white/95 p-3.5 shadow-xl backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4688BD]">
              {project.category}
            </p>
            <h4 className="mt-0.5 font-display text-sm font-bold text-[#304B8E]">
              {project.project_name}
            </h4>
            <p className="mt-1 line-clamp-2 text-xs text-[#304B8E]/75">
              {project.short_description}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button asChild size="sm" className="flex-1 bg-[#304B8E] text-white hover:bg-[#243970]">
                <Link href={`/projects/${project.id}`}>Open Details</Link>
              </Button>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraRig({ targetPos }: { targetPos: [number, number, number] | null }) {
  const { camera } = useThree();
  const desired = useRef(new THREE.Vector3(0, 3.2, 9.5));

  useFrame((_, delta) => {
    if (targetPos) {
      desired.current.set(targetPos[0], targetPos[1] + 1.8, targetPos[2] + 4.2);
    } else {
      desired.current.set(0, 3.2, 9.5);
    }
    camera.position.lerp(desired.current, Math.min(1, delta * 3.5));
  });

  return null;
}

export function ProjectExpo3D({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<{
    project: Project;
    pos: [number, number, number];
  } | null>(null);

  // Arrange booths in clean rows of 3
  const booths = projects.slice(0, 12).map((project, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = (col - 1) * 3.2;
    const z = -row * 3.2;
    return { project, pos: [x, 0, z] as [number, number, number] };
  });

  return (
    <div className="relative h-[520px] w-full overflow-hidden rounded-xl border border-[#304B8E]/20 bg-[#F0EFE0]">
      {selected && (
        <div className="absolute left-4 top-4 z-20">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelected(null)}
            className="bg-white/90 text-[#304B8E]"
          >
            &larr; Return to Gallery
          </Button>
        </div>
      )}

      <CanvasWrapper camera={{ position: [0, 3.2, 9.5], fov: 45 }}>
        <color attach="background" args={["#F0EFE0"]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 10, 5]} intensity={1.1} castShadow />
        <CameraRig targetPos={selected?.pos ?? null} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          maxPolarAngle={Math.PI / 2.1}
          minDistance={3}
          maxDistance={16}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, -3]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#E6E4D2" roughness={0.85} />
        </mesh>

        {booths.map(({ project, pos }) => (
          <ProjectBooth
            key={project.id}
            project={project}
            position={pos}
            isSelected={selected?.project.id === project.id}
            onSelect={(proj, p) => setSelected({ project: proj, pos: p })}
          />
        ))}
        <Environment preset="city" />
      </CanvasWrapper>
    </div>
  );
}
