"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Trail } from "@react-three/drei";
import * as THREE from "three";

// High-speed train that zooms in and comes to a halt
function Train() {
    const trainRef = useRef<THREE.Group>(null);
    const targetZ = 5; // Stopping position

    useFrame((state, delta) => {
        if (trainRef.current) {
            if (trainRef.current.position.z < targetZ) {
                // High speed approach
                trainRef.current.position.z += 60 * delta;
                // Subtly shake the train while moving fast
                trainRef.current.position.x = (Math.random() - 0.5) * 0.1;
            } else {
                // Slow down smoothly and halt
                trainRef.current.position.z = THREE.MathUtils.lerp(
                    trainRef.current.position.z,
                    targetZ,
                    delta * 2
                );
                trainRef.current.position.x = 0; // Stop shaking
            }
        }
    });

    return (
        <group ref={trainRef} position={[0, -2, -200]}>
            <Trail
                color={new THREE.Color("#dc2626")}
                attenuation={(t) => t * t}
                width={0.2}
                length={20}
            >
                {/* Train Body */}
                <mesh position={[0, 1.5, 0]}>
                    <boxGeometry args={[2.5, 3, 10]} />
                    <meshStandardMaterial
                        color="#0a0a0a"
                        metalness={0.9}
                        roughness={0.1}
                        envMapIntensity={2}
                    />
                </mesh>

                {/* Glowing Headlights */}
                <mesh position={[-0.8, 1, 5.1]}>
                    <boxGeometry args={[0.5, 0.3, 0.1]} />
                    <meshBasicMaterial color="#ffffff" toneMapped={false} />
                    <pointLight color="#ffffff" intensity={2} distance={20} position={[0, 0, 1]} />
                </mesh>
                <mesh position={[0.8, 1, 5.1]}>
                    <boxGeometry args={[0.5, 0.3, 0.1]} />
                    <meshBasicMaterial color="#ffffff" toneMapped={false} />
                    <pointLight color="#ffffff" intensity={2} distance={20} position={[0, 0, 1]} />
                </mesh>

                {/* Evil Red Accent Light */}
                <mesh position={[0, 2.5, 5.05]}>
                    <boxGeometry args={[1.5, 0.1, 0.1]} />
                    <meshBasicMaterial color="#dc2626" toneMapped={false} />
                    <pointLight color="#dc2626" intensity={5} distance={10} position={[0, 0, 0.5]} />
                </mesh>
            </Trail>
        </group>
    );
}

// Emissive red tracks extending into infinity
function Tracks() {
    return (
        <group position={[0, -2, 0]}>
            {/* Left Rail */}
            <mesh position={[-1.5, 0, 0]}>
                <boxGeometry args={[0.2, 0.2, 500]} />
                <meshStandardMaterial color="#333" metalness={1} roughness={0.2} />
            </mesh>
            {/* Right Rail */}
            <mesh position={[1.5, 0, 0]}>
                <boxGeometry args={[0.2, 0.2, 500]} />
                <meshStandardMaterial color="#333" metalness={1} roughness={0.2} />
            </mesh>

            {/* Glowing center track accent */}
            <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[0.5, 0.01, 500]} />
                <meshBasicMaterial color="#7f1d1d" transparent opacity={0.3} toneMapped={false} />
            </mesh>
        </group>
    );
}

// Particle dust flowing towards the viewer to create speed illusion
function SpeedParticles() {
    const particlesCount = 500;
    const positions = useMemo(() => {
        const pos = new Float32Array(particlesCount * 3);
        for (let i = 0; i < particlesCount; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 40;     // x
            pos[i * 3 + 1] = Math.random() * 20 - 5;     // y
            pos[i * 3 + 2] = (Math.random() - 0.5) * 100; // z
        }
        return pos;
    }, []);

    const particlesRef = useRef<THREE.Points>(null);

    useFrame((state, delta) => {
        if (particlesRef.current) {
            // Particles rush towards the camera (positive Z)
            const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
            for (let i = 0; i < particlesCount; i++) {
                positions[i * 3 + 2] += 40 * delta; // Speed
                // Reset if behind camera
                if (positions[i * 3 + 2] > 20) {
                    positions[i * 3 + 2] = -80;
                }
            }
            particlesRef.current.geometry.attributes.position.needsUpdate = true;
        }
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particlesCount}
                    array={positions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.1}
                color="#dc2626"
                transparent
                opacity={0.6}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </points>
    );
}

export default function LandingScene3D() {
    return (
        <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", background: "#ffffff" }}>
            <Canvas
                camera={{ position: [0, 2, 18], fov: 45 }}
                gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
            >
                <color attach="background" args={["#ffffff"]} />
                <fog attach="fog" args={["#ffffff", 10, 80]} />

                <ambientLight intensity={0.8} color="#ffffff" />
                <directionalLight position={[10, 20, 10]} intensity={1.5} color="#ffffff" />

                <SpeedParticles />
                <Tracks />
                <Train />

            </Canvas>
        </div>
    );
}
