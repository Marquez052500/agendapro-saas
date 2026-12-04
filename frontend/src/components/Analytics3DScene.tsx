import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, MeshReflectorMaterial, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface ServiceMetric {
  servicio: string;
  citas: number;
  ingresos: number;
}

interface Analytics3DSceneProps {
  servicesData: ServiceMetric[];
  retentionRate: number;
}

function Bar3D({
  position,
  height,
  color,
  label,
  valueText,
}: {
  position: [number, number, number];
  height: number;
  color: string;
  label: string;
  valueText: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScaleY = hovered ? 1.08 : 1;
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetScaleY, delta * 8);
  });

  const safeHeight = Math.max(height, 0.35);

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        position={[0, safeHeight / 2, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <boxGeometry args={[0.85, safeHeight, 0.85]} />
        <meshStandardMaterial
          color={hovered ? '#a5b4fc' : color}
          roughness={0.2}
          metalness={0.75}
          emissive={color}
          emissiveIntensity={hovered ? 0.45 : 0.15}
        />
      </mesh>

      <Text
        position={[0, safeHeight + 0.38, 0]}
        fontSize={0.24}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {valueText}
      </Text>

      <Text
        position={[0, -0.25, 0.55]}
        rotation={[-Math.PI / 5, 0, 0]}
        fontSize={0.2}
        color="#a1a1aa"
        maxWidth={1.4}
        anchorX="center"
        anchorY="top"
      >
        {label}
      </Text>
    </group>
  );
}

function CoreOrb({ retentionRate }: { retentionRate: number }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.4;
      ringRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.6}>
      <group position={[2.6, 1.8, -1.2]}>
        <mesh>
          <icosahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial
            color="#6366f1"
            wireframe
            emissive="#818cf8"
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh ref={ringRef}>
          <torusGeometry args={[0.85, 0.025, 16, 64]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.8} />
        </mesh>
        <Text position={[0, -1.05, 0]} fontSize={0.2} color="#34d399" anchorX="center">
          {`RETENCIÓN ${retentionRate}%`}
        </Text>
      </group>
    </Float>
  );
}

export default function Analytics3DScene({ servicesData, retentionRate }: Analytics3DSceneProps) {
  const items = servicesData.length > 0 ? servicesData.slice(0, 4) : [{ servicio: 'Sin datos', citas: 0, ingresos: 0 }];
  const maxRevenue = Math.max(...items.map((i) => Number(i.ingresos)), 1);
  const colors = ['#6366f1', '#10b981', '#8b5cf6', '#06b6d4'];

  return (
    <div className="bg-[#111113] rounded-2xl border border-zinc-800/90 overflow-hidden relative">
      <div className="absolute top-4 left-5 z-10 pointer-events-none">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
          WebGL 3D Engine
        </span>
        <h3 className="text-sm font-semibold text-white mt-2">
          Topología Volumétrica de Ingresos
        </h3>
        <p className="text-[11px] text-zinc-400">
          Arrastra para rotar en 360° • Scroll para zoom
        </p>
      </div>

      <div className="h-[340px] w-full cursor-grab active:cursor-grabbing">
        <Canvas shadows camera={{ position: [0, 3.2, 6.2], fov: 42 }}>
          <color attach="background" args={['#0b0b0e']} />
          <fog attach="fog" args={['#0b0b0e', 8, 18]} />
          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} color="#ffffff" castShadow />
          <pointLight position={[-4, 4, -2]} intensity={1.2} color="#6366f1" />

          <group position={[-0.8, -0.8, 0]}>
            {items.map((item, idx) => {
              const normalizedHeight = (Number(item.ingresos) / maxRevenue) * 2.6;
              const xPos = (idx - (items.length - 1) / 2) * 1.45;
              return (
                <Bar3D
                  key={idx}
                  position={[xPos, 0, 0]}
                  height={normalizedHeight}
                  color={colors[idx % colors.length]}
                  label={item.servicio}
                  valueText={`$${(Number(item.ingresos) / 1000).toFixed(0)}k`}
                />
              );
            })}

            {/* Plataforma reflectante */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
              <planeGeometry args={[14, 14]} />
              <MeshReflectorMaterial
                blur={[300, 100]}
                resolution={512}
                mixBlur={1}
                mixStrength={40}
                roughness={0.85}
                depthScale={1.2}
                minDepthThreshold={0.4}
                maxDepthThreshold={1.4}
                color="#121216"
                metalness={0.5}
                mirror={0.35}
              />
            </mesh>
          </group>

          <CoreOrb retentionRate={retentionRate} />
          <Environment preset="city" />
          <OrbitControls
            enablePan={false}
            minDistance={4}
            maxDistance={10}
            maxPolarAngle={Math.PI / 2 - 0.08}
          />
        </Canvas>
      </div>
    </div>
  );
}