"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, OrbitControls, RoundedBox } from "@react-three/drei";
import { Component, Suspense, useRef, type ReactNode } from "react";
import * as THREE from "three";

function Model({ color = "#a3ff4f", interactive = false }: { color?: string; interactive?: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!interactive && group.current) {
      group.current.rotation.y += delta * .18;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, Math.sin(state.clock.elapsedTime * .35) * .06, .03);
    }
  });
  return <group ref={group} rotation={[.12, -.25, -.15]}>
    <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.37, .065, 20, 80]} /><meshStandardMaterial color="#d1d5db" metalness={.92} roughness={.16} /></mesh>
    <mesh position={[0, .38, 0]} castShadow receiveShadow><RoundedBox args={[1.35, 2.15, .3]} radius={.16} smoothness={5} /><meshPhysicalMaterial color="#242a36" metalness={.72} roughness={.24} clearcoat={.7} /></mesh>
    <mesh position={[0, .38, .162]}><RoundedBox args={[1.08, .8, .025]} radius={.1} smoothness={4} /><meshStandardMaterial color="#070a11" roughness={.12} metalness={.3} /></mesh>
    <mesh position={[0, .39, .18]}><RoundedBox args={[1.19, .9, .035]} radius={.12} smoothness={4} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={.5} metalness={.4} roughness={.25} /></mesh>
    <mesh position={[0, .38, .204]}><RoundedBox args={[1.01, .72, .02]} radius={.08} smoothness={4} /><meshStandardMaterial color="#10141d" roughness={.15} /></mesh>
    <mesh position={[0, 1.05, .17]}><boxGeometry args={[.85, .045, .025]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={.8} /></mesh>
    <mesh position={[0, -.25, .18]}><sphereGeometry args={[.045, 24, 16]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} /></mesh>
    {[.65, .35].map((y) => <mesh key={y} position={[-.7, y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.11, .11, .14, 32]} /><meshStandardMaterial color={color} metalness={.55} roughness={.22} /></mesh>)}
  </group>;
}
function Fallback() { return <div className="model-fallback"><div className="fallback-key"><span>D</span></div><small>3D preview unavailable in this browser</small></div>; }
class CanvasErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error("3D preview failed", error); }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}
export function ThreeKeychain({ color, interactive = false }: { color?: string; interactive?: boolean }) {
  return <div className="three-wrap"><CanvasErrorBoundary><Suspense fallback={<Fallback />}><Canvas shadows dpr={[1, 1.6]} camera={{ position: [3.5, 2.5, 5.2], fov: 34 }} gl={{ alpha: true, antialias: true }}>
    <color attach="background" args={["#f7f8fc"]} /><ambientLight intensity={1.15} /><directionalLight position={[3, 5, 4]} intensity={3} castShadow shadow-mapSize={1024} /><pointLight position={[-3, 1, -2]} color="#b59cff" intensity={22} />
    <Float speed={interactive ? 0 : 1.4} rotationIntensity={interactive ? 0 : .16} floatIntensity={interactive ? 0 : .2}><Model color={color} interactive={interactive} /></Float>
    <ContactShadows position={[0, -1, 0]} opacity={.3} scale={5} blur={2.8} far={4} /><Environment preset="studio" />{interactive && <OrbitControls enablePan={false} minDistance={3.5} maxDistance={8} />}
  </Canvas></Suspense></CanvasErrorBoundary></div>;
}
