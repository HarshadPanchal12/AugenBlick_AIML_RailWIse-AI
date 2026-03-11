"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { fetchNetwork, fetchStations, findRoute } from "@/lib/api";
import { Map } from "lucide-react";

const NetworkGraph3D = dynamic(() => import("@/components/NetworkGraph3D"), {
    ssr: false,
    loading: () => <div className="skeleton" style={{ width: "100%", height: 400 }} />,
});

export default function RoutePlanner() {
    const [stations, setStations] = useState<any[]>([]);
    const [network, setNetwork] = useState<any>(null);
    const [source, setSource] = useState("");
    const [target, setTarget] = useState("");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStations().then(setStations);
        fetchNetwork().then(setNetwork);
    }, []);

    const handleSearch = async () => {
        if (!source || !target) return;
        setLoading(true);
        const res = await findRoute(source, target);
        setResult(res);
        setLoading(false);
    };

    return (
        <div>
            <div style={{ marginBottom: 32 }}>
                <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        fontSize: 28,
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #0f172a, #475569)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        marginBottom: 4,
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Map size={32} color="#0f172a" />
                        <span>Intelligent Route Planner</span>
                    </div>
                </motion.h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                    Find the optimal route using Dijkstra&apos;s algorithm with delay-aware temporal weights
                </p>
            </div>

            {/* Search Controls */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{
                    padding: 24,
                    marginBottom: 24,
                    display: "flex",
                    gap: 16,
                    alignItems: "flex-end",
                }}
            >
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12, color: "#475569", marginBottom: 6, display: "block", fontWeight: 500 }}>
                        Origin Station
                    </label>
                    <select className="input-field" value={source} onChange={(e) => setSource(e.target.value)}>
                        <option value="">Select origin...</option>
                        {stations.map((s) => (
                            <option key={s.name} value={s.name}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12, color: "#475569", marginBottom: 6, display: "block", fontWeight: 500 }}>
                        Destination Station
                    </label>
                    <select className="input-field" value={target} onChange={(e) => setTarget(e.target.value)}>
                        <option value="">Select destination...</option>
                        {stations.map((s) => (
                            <option key={s.name} value={s.name}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <button className="btn-primary" onClick={handleSearch} disabled={loading}>
                    {loading ? "Computing..." : "Find Route"}
                </button>
            </motion.div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                {/* 3D Graph */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card"
                    style={{ height: 420, padding: 0, overflow: "hidden" }}
                >
                    <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                        <h3 style={{ fontSize: 14, fontWeight: 600 }}>Network View</h3>
                    </div>
                    <div style={{ height: "calc(100% - 44px)" }}>
                        <NetworkGraph3D data={network} highlightedPath={result?.path || []} />
                    </div>
                </motion.div>

                {/* Route Details */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card"
                    style={{ padding: 24 }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, color: "#0f172a" }}>
                        Route Analysis
                    </h3>
                    {result ? (
                        result.error ? (
                            <div style={{ color: "#ef4444", fontSize: 14 }}>{result.error}</div>
                        ) : (
                            <>
                                {/* Total time */}
                                <div
                                    style={{
                                        padding: 16,
                                        borderRadius: 12,
                                        background: "rgba(99, 102, 241, 0.1)",
                                        border: "1px solid rgba(99, 102, 241, 0.2)",
                                        marginBottom: 20,
                                        textAlign: "center",
                                    }}
                                >
                                    <div style={{ fontSize: 12, color: "#475569", marginBottom: 4 }}>
                                        TOTAL TRAVEL TIME
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 36,
                                            fontWeight: 800,
                                            fontFamily: "var(--font-mono)",
                                            background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                                            WebkitBackgroundClip: "text",
                                            WebkitTextFillColor: "transparent",
                                        }}
                                    >
                                        {result.total_time} min
                                    </div>
                                </div>

                                {/* Path Steps */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                                    {result.segments?.map((seg: any, i: number) => (
                                        <div key={i}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 12,
                                                    padding: "10px 0",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: 28,
                                                        height: 28,
                                                        borderRadius: "50%",
                                                        background: seg.delay > 0
                                                            ? "linear-gradient(135deg, #ef4444, #f43f5e)"
                                                            : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                        color: "#0f172a",
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {i + 1}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: 13, fontWeight: 500 }}>
                                                        {seg.from} → {seg.to}
                                                    </div>
                                                    <div style={{ fontSize: 11, color: "#64748b" }}>
                                                        {seg.base_time} min
                                                        {seg.delay > 0 && (
                                                            <span style={{ color: "#ef4444", marginLeft: 6 }}>
                                                                (+{seg.delay}min delay)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            {i < result.segments.length - 1 && (
                                                <div
                                                    style={{
                                                        width: 2,
                                                        height: 16,
                                                        background: "rgba(99, 102, 241, 0.3)",
                                                        marginLeft: 13,
                                                    }}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )
                    ) : (
                        <div style={{ color: "#64748b", fontSize: 14, textAlign: "center", padding: 40 }}>
                            Select origin and destination to compute the optimal route
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
