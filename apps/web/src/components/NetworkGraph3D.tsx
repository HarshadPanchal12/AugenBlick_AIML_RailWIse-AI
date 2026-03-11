"use client";

import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MapControls, Text, Html } from "@react-three/drei";
import * as THREE from "three";

interface Node {
    name: string;
    lat: number;
    lng: number;
}

interface Edge {
    source: string;
    target: string;
    time_mins: number;
    active_delay: number;
}

interface NetworkData {
    nodes: Node[];
    edges: Edge[];
}

interface CascadeItem {
    station: string;
    cascaded_delay: number;
    hop_level: number;
}

function latLngTo3D(lat: number, lng: number): [number, number, number] {
    const scale = 80;
    const centerLat = 19.08;
    const centerLng = 72.88;
    const x = (lng - centerLng) * scale;
    const y = (lat - centerLat) * scale;
    return [x, y, 0];
}

function StationNode({
    node,
    cascadeData,
    isHighlighted,
    onHover,
}: {
    node: Node;
    cascadeData?: CascadeItem;
    isHighlighted: boolean;
    onHover: (name: string | null) => void;
}) {
    const meshRef = useRef<THREE.Mesh>(null!);
    const pos = useMemo(() => latLngTo3D(node.lat, node.lng), [node.lat, node.lng]);

    const color = useMemo(() => {
        if (cascadeData) {
            if (cascadeData.hop_level === 0) return "#ef4444";
            if (cascadeData.cascaded_delay > 10) return "#f97316";
            if (cascadeData.cascaded_delay > 5) return "#f59e0b";
            return "#10b981";
        }
        return isHighlighted ? "#06b6d4" : "#6366f1";
    }, [cascadeData, isHighlighted]);

    const radius = cascadeData ? 0.15 + cascadeData.cascaded_delay * 0.01 : 0.12;

    useFrame((state) => {
        if (meshRef.current) {
            const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
            meshRef.current.scale.setScalar(cascadeData ? scale * 1.2 : scale);
        }
    });

    return (
        <group position={pos}>
            {/* Core sphere */}
            <mesh
                ref={meshRef}
                onPointerOver={() => onHover(node.name)}
                onPointerOut={() => onHover(null)}
            >
                <sphereGeometry args={[radius, 16, 16]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={cascadeData ? 0.8 : 0.4}
                />
            </mesh>

            {/* Delay indicator */}
            {cascadeData && cascadeData.cascaded_delay > 0 && (
                <Html position={[0.3, 0.3, 0]} distanceFactor={8} style={{ pointerEvents: "none" }}>
                    <div
                        style={{
                            background: "rgba(239, 68, 68, 0.9)",
                            color: "#0f172a",
                            padding: "2px 6px",
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            fontFamily: "'JetBrains Mono', monospace",
                        }}
                    >
                        +{cascadeData.cascaded_delay}m
                    </div>
                </Html>
            )}
        </group>
    );
}

function TrackEdge({
    start,
    end,
    delay,
}: {
    start: [number, number, number];
    end: [number, number, number];
    delay: number;
}) {
    const ref = useRef<THREE.Line>(null!);
    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array([...start, ...end]);
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        return geo;
    }, [start, end]);

    const color = delay > 0 ? (delay > 10 ? "#ef4444" : "#f59e0b") : "#334155";

    return (
        <primitive object={new THREE.Line(
            geometry,
            new THREE.LineBasicMaterial({ color, transparent: true, opacity: delay > 0 ? 0.9 : 0.3 })
        )} />
    );
}

function Scene({
    data,
    cascadeData = [],
    highlightedPath = [],
}: {
    data: NetworkData;
    cascadeData: CascadeItem[];
    highlightedPath: string[];
}) {
    const [, setHoveredStation] = useState<string | null>(null);

    const nodeMap: Record<string, Node> = {};
    data.nodes.forEach((n) => (nodeMap[n.name] = n));

    const cascadeMap: Record<string, CascadeItem> = {};
    cascadeData.forEach((c) => (cascadeMap[c.station] = c));

    return (
        <>
            <ambientLight intensity={0.4} />
            <pointLight position={[10, 10, 10]} intensity={0.8} />
            <pointLight position={[-10, -10, 5]} intensity={0.3} color="#6366f1" />

            <MapControls
                enablePan
                enableZoom
                enableRotate
                minDistance={2}
                maxDistance={25}
                autoRotate={cascadeData.length === 0}
                autoRotateSpeed={0.5}
                zoomSpeed={1.2}
                panSpeed={1.0}
            />

            {/* Edges */}
            {data.edges.map((edge, i) => {
                const srcNode = nodeMap[edge.source];
                const tgtNode = nodeMap[edge.target];
                if (!srcNode || !tgtNode) return null;
                return (
                    <TrackEdge
                        key={`edge-${i}`}
                        start={latLngTo3D(srcNode.lat, srcNode.lng)}
                        end={latLngTo3D(tgtNode.lat, tgtNode.lng)}
                        delay={edge.active_delay}
                    />
                );
            })}

            {/* Nodes */}
            {data.nodes.map((node) => (
                <StationNode
                    key={node.name}
                    node={node}
                    cascadeData={cascadeMap[node.name]}
                    isHighlighted={highlightedPath.includes(node.name)}
                    onHover={setHoveredStation}
                />
            ))}
        </>
    );
}

export default function NetworkGraph3D({
    data,
    cascadeData = [],
    highlightedPath = [],
}: {
    data: NetworkData | null;
    cascadeData?: CascadeItem[];
    highlightedPath?: string[];
}) {
    if (!data || !data.nodes || data.nodes.length === 0) {
        return (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748b",
                    fontSize: 14,
                }}
            >
                Loading network graph...
            </div>
        );
    }

    return (
        <Canvas
            camera={{ position: [0, 0, 8], fov: 60 }}
            style={{ width: "100%", height: "100%", background: "transparent" }}
        >
            <Scene data={data} cascadeData={cascadeData} highlightedPath={highlightedPath} />
        </Canvas>
    );
}
