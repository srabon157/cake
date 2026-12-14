import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function Strawberry({
  position,
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const berryGeo = useMemo(() => {
    const points = [
      new THREE.Vector2(0.001, -0.14),
      new THREE.Vector2(0.05, -0.12),
      new THREE.Vector2(0.095, -0.04),
      new THREE.Vector2(0.115, 0.05),
      new THREE.Vector2(0.085, 0.12),
      new THREE.Vector2(0.001, 0.14),
    ];
    return new THREE.LatheGeometry(points, 20);
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={berryGeo} castShadow>
        <meshPhysicalMaterial
          color="#C92A4C"
          roughness={0.28}
          clearcoat={0.65}
          clearcoatRoughness={0.2}
        />
      </mesh>
      {/* Calyx leaves */}
      {[0, 1.25, 2.5, 3.75, 5.0].map((angle, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(angle) * 0.04, 0.135, Math.sin(angle) * 0.04]}
          rotation={[0.45, angle, 0.35]}
        >
          <coneGeometry args={[0.025, 0.075, 5]} />
          <meshStandardMaterial color="#3B6E4C" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function GlazedCherry({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const stemGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.07, 0),
      new THREE.Vector3(0.02, 0.16, 0.01),
      new THREE.Vector3(0.06, 0.24, -0.01),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.006, 6, false);
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshPhysicalMaterial
          color="#961335"
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
      <mesh geometry={stemGeo}>
        <meshStandardMaterial color="#4D3327" roughness={0.7} />
      </mesh>
    </group>
  );
}

function BlossomPetal({
  position,
  rotation,
  color = '#EAD9FA',
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.065, 0, Math.sin(a) * 0.065]}
            rotation={[0.35, -a, 0]}
            scale={[1, 0.28, 1.35]}
          >
            <sphereGeometry args={[0.055, 16, 12]} />
            <meshPhysicalMaterial
              color={color}
              roughness={0.45}
              sheen={0.8}
              sheenColor="#FFFFFF"
            />
          </mesh>
        );
      })}
      <mesh position={[0, 0.015, 0]}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshStandardMaterial color="#F2CF78" roughness={0.35} />
      </mesh>
    </group>
  );
}

function CreamDollop({
  position,
  scale = 1,
  color = '#FFFBF5',
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0, 0]} castShadow>
        <coneGeometry args={[0.075, 0.13, 18]} />
        <meshPhysicalMaterial color={color} roughness={0.38} sheen={0.5} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <torusGeometry args={[0.055, 0.025, 12, 24]} />
        <meshPhysicalMaterial color={color} roughness={0.38} />
      </mesh>
    </group>
  );
}

function CakeStand({ y }: { y: number }) {
  const standGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.42),
      new THREE.Vector2(0.55, -0.42),
      new THREE.Vector2(0.42, -0.35),
      new THREE.Vector2(0.18, -0.25),
      new THREE.Vector2(0.14, -0.05),
      new THREE.Vector2(1.24, -0.02),
      new THREE.Vector2(1.26, 0.03),
      new THREE.Vector2(0.01, 0.03),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  return (
    <mesh geometry={standGeo} position={[0, y, 0]} receiveShadow castShadow>
      <meshPhysicalMaterial
        color="#F8F1EA"
        roughness={0.18}
        metalness={0.05}
        clearcoat={0.75}
        clearcoatRoughness={0.15}
      />
    </mesh>
  );
}

function PearlRing({ radius, y, count, color = '#FFF8F0' }: { radius: number; y: number; count: number; color?: string }) {
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            castShadow
          >
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshPhysicalMaterial color={color} roughness={0.18} metalness={0.15} clearcoat={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

function CoutureCakeAssembly({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const candleFlameRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetRotY = pointer.current.x * 0.25 + state.clock.elapsedTime * 0.14;
      const targetRotX = pointer.current.y * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 2.5
      );
    }
    if (candleFlameRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.12;
      candleFlameRef.current.scale.set(1, pulse, 1);
    }
  });

  // Drip drops around the top tier
  const drips = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const len = 0.09 + (i % 3) * 0.055;
        return { angle, len };
      }),
    []
  );

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      {/* Porcelain Cake Stand */}
      <CakeStand y={-0.36} />

      {/* Tier 1: Lavender Purple Swiss Buttercream */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.08, 0.78, 48]} />
        <meshPhysicalMaterial
          color="#C9B0EB"
          roughness={0.44}
          sheen={0.55}
          sheenColor="#F6EEFF"
          clearcoat={0.1}
        />
      </mesh>
      <PearlRing radius={1.07} y={-0.32} count={36} color="#F7E5F0" />

      {/* Tier 2: Soft Pastel Pink Buttercream */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.8, 0.62, 48]} />
        <meshPhysicalMaterial
          color="#F7CEDD"
          roughness={0.4}
          sheen={0.6}
          sheenColor="#FFF4F8"
        />
      </mesh>
      <PearlRing radius={0.8} y={0.43} count={28} color="#EAD7FB" />

      {/* Tier 3: Warm Ivory Crown with Plum Berry Glaze Top */}
      <mesh position={[0, 1.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.53, 0.55, 0.48, 48]} />
        <meshPhysicalMaterial color="#FFF9F3" roughness={0.36} sheen={0.5} />
      </mesh>
      <PearlRing radius={0.55} y={1.02} count={20} color="#F5D7E4" />

      {/* Glossy Plum/Berry Drip Glaze Cap on Top Tier */}
      <mesh position={[0, 1.47, 0]} castShadow>
        <cylinderGeometry args={[0.545, 0.545, 0.045, 48]} />
        <meshPhysicalMaterial
          color="#783D8B"
          roughness={0.14}
          clearcoat={0.95}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {drips.map((d, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(d.angle) * 0.538,
            1.45 - d.len / 2,
            Math.sin(d.angle) * 0.538,
          ]}
        >
          <capsuleGeometry args={[0.028, d.len, 6, 12]} />
          <meshPhysicalMaterial
            color="#783D8B"
            roughness={0.14}
            clearcoat={0.95}
          />
        </mesh>
      ))}

      {/* Crown Garnishes on Top Tier */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <CreamDollop
            key={i}
            position={[Math.cos(a) * 0.37, 1.53, Math.sin(a) * 0.37]}
            scale={0.85}
          />
        );
      })}
      <Strawberry position={[0.24, 1.57, 0.18]} rotation={[0.2, 0.5, -0.25]} scale={0.95} />
      <Strawberry position={[-0.22, 1.56, 0.2]} rotation={[0.15, -0.4, 0.3]} scale={0.9} />
      <GlazedCherry position={[0.0, 1.56, -0.24]} scale={0.95} />
      <BlossomPetal position={[0.68, 0.56, 0.44]} rotation={[0.7, 0.4, 0]} color="#EAD6FA" />
      <BlossomPetal position={[-0.74, 0.16, 0.72]} rotation={[1.1, -0.5, 0.2]} color="#FAD7E5" />

      {/* Champagne Gold Birthday Candle & Warm Flame */}
      <mesh position={[0, 1.66, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.025, 0.34, 16]} />
        <meshStandardMaterial color="#DFBA73" metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh ref={candleFlameRef} position={[0, 1.88, 0]}>
        <sphereGeometry args={[0.036, 12, 12]} />
        <meshBasicMaterial color="#FFE196" />
      </mesh>
      <pointLight position={[0, 1.92, 0]} color="#FFD68A" intensity={1.4} distance={2.5} />

      {/* Floating Strawberries, Cherries, Cream Dollops & Lavender Blossoms */}
      <Float speed={1.7} rotationIntensity={0.6} floatIntensity={0.45}>
        <Strawberry position={[-1.55, 0.85, 0.45]} rotation={[0.3, 0.4, -0.2]} scale={1.15} />
      </Float>
      <Float speed={2.1} rotationIntensity={0.8} floatIntensity={0.5}>
        <GlazedCherry position={[1.55, 1.05, 0.3]} scale={1.15} />
      </Float>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.4}>
        <BlossomPetal position={[1.45, 0.25, 0.65]} rotation={[0.6, -0.4, 0.3]} color="#DFC9F8" scale={1.25} />
      </Float>
      <Float speed={1.9} rotationIntensity={0.5} floatIntensity={0.45}>
        <BlossomPetal position={[-1.4, 0.1, -0.2]} rotation={[0.9, 0.6, -0.2]} color="#FAD4E3" scale={1.15} />
      </Float>
      <Float speed={2.2} rotationIntensity={0.4} floatIntensity={0.4}>
        <CreamDollop position={[1.3, 1.48, -0.45]} scale={1.1} color="#F7EFFF" />
      </Float>
      <Float speed={1.6} rotationIntensity={0.7} floatIntensity={0.5}>
        <Strawberry position={[-1.25, 1.45, -0.35]} rotation={[-0.25, -0.3, 0.35]} scale={0.95} />
      </Float>
      <Float speed={2.4} rotationIntensity={0.3} floatIntensity={0.35}>
        <mesh position={[-1.65, 0.4, -0.3]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshPhysicalMaterial color="#F7D5E4" roughness={0.15} clearcoat={0.9} />
        </mesh>
      </Float>
      <Float speed={2.0} rotationIntensity={0.3} floatIntensity={0.35}>
        <mesh position={[1.7, 0.65, -0.3]}>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshPhysicalMaterial color="#D6BEF3" roughness={0.15} clearcoat={0.9} />
        </mesh>
      </Float>
    </group>
  );
}

function FallbackHeroArtwork() {
  return (
    <div className="relative h-full w-full flex items-center justify-center p-4">
      <div className="relative w-full max-w-[440px] aspect-square rounded-[2.5rem] overflow-hidden border border-lavender-200/80 shadow-2xl lavender-glow bg-cream-50">
        <img
          src="/images/editorial-atelier.jpg"
          alt="Crave & Bake signature handcrafted celebration cake"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-900/35 via-transparent to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 rounded-2xl luxury-glass px-4 py-3 border border-white/60">
          <p className="text-xs uppercase tracking-[0.2em] text-plum-700 font-semibold">
            Crave &amp; Bake Atelier
          </p>
          <p className="font-display text-lg text-plum-900">
            Handcrafted Couture Tiers · Dhaka
          </p>
        </div>
      </div>
    </div>
  );
}

export function HeroCakeScene() {
  const [webglReady, setWebglReady] = useState(true);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  if (!webglReady) {
    return <FallbackHeroArtwork />;
  }

  return (
    <SceneErrorBoundary fallback={<FallbackHeroArtwork />}>
      <div
        className="relative w-full h-[420px] sm:h-[490px] lg:h-[560px] cursor-grab active:cursor-grabbing select-none"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }}
        aria-label="Interactive 3D Crave & Bake Celebration Cake"
      >
        <Suspense fallback={<FallbackHeroArtwork />}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 1.35, 5.2], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            {/* Soft Lavender & Warm Studio Lighting */}
            <ambientLight intensity={0.75} color="#FFF8F4" />
            <spotLight
              position={[4.5, 6.5, 4.5]}
              angle={0.45}
              penumbra={0.85}
              intensity={2.2}
              color="#FFF2E5"
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <pointLight position={[-4, 3, 2]} intensity={1.8} color="#D8BCFA" />
            <pointLight position={[3.5, 1.5, -3]} intensity={1.4} color="#F7C2D7" />

            {/* Procedural Studio Softboxes (Zero external network HDRI fetch) */}
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 3, 0, 1]}>
                <Lightformer
                  form="circle"
                  intensity={2.2}
                  color="#FFF4EA"
                  scale={5}
                  position={[0, 4, 2]}
                />
                <Lightformer
                  form="ring"
                  intensity={1.5}
                  color="#E2CEFB"
                  scale={6}
                  position={[-4, 2, -2]}
                />
                <Lightformer
                  form="rect"
                  intensity={1.4}
                  color="#F9D2E2"
                  scale={[5, 2, 1]}
                  position={[4, 1, 2]}
                />
              </group>
            </Environment>

            <CoutureCakeAssembly pointer={pointerRef} />

            <ContactShadows
              position={[0, -0.82, 0]}
              opacity={0.32}
              scale={6}
              blur={2.4}
              far={3}
              color="#4B245A"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 3.4}
              maxPolarAngle={Math.PI / 1.95}
              dampingFactor={0.07}
              enableDamping
            />
          </Canvas>
        </Suspense>

        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full luxury-glass border border-lavender-200/80 px-3.5 py-1 text-[11px] font-medium tracking-wider uppercase text-plum-800/80 shadow-sm">
          Drag to rotate · Interactive 3D Couture Cake
        </div>
      </div>
    </SceneErrorBoundary>
  );
}
