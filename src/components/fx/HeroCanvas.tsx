"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useRef } from "react";
import type { Group } from "three";

function Model({ src }: { src: string }) {
  const group = useRef<Group>(null);
  const { scene } = useGLTF(src);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group} position={[0, -0.9, 0]}>
      <primitive object={scene} />
    </group>
  );
}

export default function HeroCanvas({ src }: { src: string }) {
  return (
    <div className="h-[280px] lg:h-[420px] w-full overflow-hidden border border-[#ccff00]/20 bg-[#0b0c0b]">
      <Canvas camera={{ position: [0, 0.4, 3.2], fov: 35 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#0b0c0b"]} />
        <ambientLight intensity={0.35} />
        <spotLight position={[4, 6, 3]} intensity={2.2} color="#ccff00" />
        <spotLight position={[-4, 3, -2]} intensity={1.4} color="#3ee0ff" />
        <Model src={src} />
        <ContactShadows opacity={0.45} scale={8} blur={2.4} far={4} />
        <Environment preset="city" />
        <EffectComposer>
          <Bloom intensity={0.35} luminanceThreshold={0.7} mipmapBlur />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
