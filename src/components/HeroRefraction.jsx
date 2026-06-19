import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Environment, Float, RoundedBox } from '@react-three/drei';

function RefractingGlassPanel() {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime;
      meshRef.current.rotation.z = Math.sin(t * 0.3) * 0.15;
      meshRef.current.position.y = Math.sin(t * 0.5) * 0.2;
    }
  });

  return (
    <Float speed={0.8} rotationIntensity={0.3} floatIntensity={0.5}>
      <RoundedBox ref={meshRef} args={[3, 2.2, 0.15]} radius={0.3} smoothness={8} position={[0, 0, 0]}>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.4}
          samples={6}
          resolution={256}
          transmission={0.95}
          roughness={0.05}
          thickness={0.5}
          chromaticAberration={0.06}
          anisotropy={0.3}
          distortion={0.3}
          distortionScale={0.2}
          temporalDistortion={0.1}
          color="#ffffff"
          toneMapped={true}
        />
      </RoundedBox>
    </Float>
  );
}

function GlassOrbs() {
  const orbs = useMemo(() => [
    { pos: [-2.5, 1.2, -1], scale: 0.4, speed: 0.7 },
    { pos: [2.8, -0.8, -0.5], scale: 0.3, speed: 0.9 },
    { pos: [1.5, 1.5, -2], scale: 0.5, speed: 0.5 },
  ], []);

  return orbs.map((orb, i) => (
    <Float key={i} speed={orb.speed} floatIntensity={0.8}>
      <mesh position={orb.pos}>
        <sphereGeometry args={[orb.scale, 24, 24]} />
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.2}
          samples={4}
          resolution={128}
          transmission={0.9}
          roughness={0.1}
          thickness={0.3}
          chromaticAberration={0.04}
          color="#ffffff"
          toneMapped={true}
        />
      </mesh>
    </Float>
  ));
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />
      <RefractingGlassPanel />
      <GlassOrbs />
      <Environment preset="city" />
    </>
  );
}

export default function HeroRefraction() {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
    }} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}

