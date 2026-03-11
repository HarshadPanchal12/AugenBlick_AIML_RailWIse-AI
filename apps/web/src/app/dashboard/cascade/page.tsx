"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { fetchNetwork, fetchStations, simulateCascade, injectDelay, resetDelays } from "@/lib/api";
import { Zap } from "lucide-react";

const NetworkGraph3D = dynamic(() => import("@/components/NetworkGraph3D"), {
    ssr: false,
    loading: () => <div className="skeleton" style={{ width: "100%", height: 400 }} />,
});

export default function CascadeSimulator() {
    const [stations, setStations] = useState<any[]>([]);
    const [network, setNetwork] = useState<any>(null);
    const [selectedStation, setSelectedStation] = useState("");
    const [delayMinutes, setDelayMinutes] = useState(30);
    const [cascadeResult, setCascadeResult] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStations().then(setStations);
        fetchNetwork().then(setNetwork);
    }, []);

    const handleSimulate = async () => {
        if (!selectedStation) return;
        setLoading(true);
        const result = await simulateCascade(selectedStation, delayMinutes);
        setCascadeResult(result);
        setLoading(false);
    };

    const handleReset = async () => {
        await resetDelays();
        setCascadeResult([]);
        const net = await fetchNetwork();
        setNetwork(net);
    };

    const maxDelay = Math.max(...cascadeResult.map((c) => c.cascaded_delay), 1);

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
                        <Zap size={32} color="#0f172a" />
                        <span>Delay Cascade Simulator</span>
                    </div>
                </motion.h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                    Simulate how a delay at one station propagates through the network using BFS
                </p>
            </div>

            {/* Controls */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{ padding: 24, marginBottom: 24, display: "flex", gap: 16, alignItems: "flex-end" }}
            >
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12, color: "#475569", marginBottom: 6, display: "block", fontWeight: 500 }}>
                        Origin of Delay
                    </label>
                    <select
                        className="input-field"
                        value={selectedStation}
                        onChange={(e) => setSelectedStation(e.target.value)}
                    >
                        <option value="">Select station...</option>
                        {stations.map((s) => (
                            <option key={s.name} value={s.name}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ width: 160 }}>
                    <label style={{ fontSize: 12, color: "#475569", marginBottom: 6, display: "block", fontWeight: 500 }}>
                        Delay (minutes)
                    </label>
                    <input
                        className="input-field"
                        type="number"
                        value={delayMinutes}
                        onChange={(e) => setDelayMinutes(Number(e.target.value))}
                        min={1}
                        max={120}
                    />
                </div>
                <button className="btn-primary" onClick={handleSimulate} disabled={loading}>
                    {loading ? "Simulating..." : "Run Simulation"}
                </button>
                <button className="btn-outline" onClick={handleReset}>
                    Reset
                </button>
            </motion.div>

            <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>
                {/* 3D Cascade Visualization */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-card"
                    style={{ height: 460, padding: 0, overflow: "hidden" }}
                >
                    <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between" }}>
                        <h3 style={{ fontSize: 14, fontWeight: 600 }}>Cascade Propagation View</h3>
                        {cascadeResult.length > 0 && <span className="badge badge-critical">ACTIVE CASCADE</span>}
                    </div>
                    <div style={{ height: "calc(100% - 44px)" }}>
                        <NetworkGraph3D data={network} cascadeData={cascadeResult} />
                    </div>
                </motion.div>

                {/* Cascade Results */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card"
                    style={{ padding: 20, overflowY: "auto", maxHeight: 460 }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "#0f172a" }}>
                        Cascade Impact Assessment
                    </h3>
                    {cascadeResult.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {cascadeResult.map((c, i) => (
                                <div
                                    key={c.station}
                                    style={{
                                        padding: "12px 14px",
                                        borderRadius: 10,
                                        background: "rgba(0, 0, 0, 0.04)",
                                        border: `1px solid ${c.hop_level === 0
                                            ? "rgba(239, 68, 68, 0.3)"
                                            : c.cascaded_delay > 10
                                                ? "rgba(245, 158, 11, 0.2)"
                                                : "rgba(0,0,0,0.04)"
                                            }`,
                                    }}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span
                                                style={{
                                                    fontSize: 14,
                                                    fontWeight: c.hop_level === 0 ? 700 : 500,
                                                    color: c.hop_level === 0 ? "#ef4444" : "#0f172a",
                                                }}
                                            >
                                                {c.station}
                                            </span>
                                            {c.hop_level === 0 && (
                                                <span className="badge badge-critical">ORIGIN</span>
                                            )}
                                        </div>
                                        <span
                                            style={{
                                                fontFamily: "var(--font-mono)",
                                                fontSize: 13,
                                                fontWeight: 700,
                                                color:
                                                    c.cascaded_delay > 15
                                                        ? "#ef4444"
                                                        : c.cascaded_delay > 5
                                                            ? "#f59e0b"
                                                            : "#10b981",
                                            }}
                                        >
                                            +{c.cascaded_delay}m
                                        </span>
                                    </div>
                                    {/* Progress bar */}
                                    <div
                                        style={{
                                            width: "100%",
                                            height: 4,
                                            borderRadius: 2,
                                            background: "rgba(0,0,0,0.05)",
                                        }}
                                    >
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(c.cascaded_delay / maxDelay) * 100}%` }}
                                            transition={{ delay: i * 0.1, duration: 0.4 }}
                                            style={{
                                                height: "100%",
                                                borderRadius: 2,
                                                background:
                                                    c.cascaded_delay > 15
                                                        ? "linear-gradient(90deg, #ef4444, #f43f5e)"
                                                        : c.cascaded_delay > 5
                                                            ? "linear-gradient(90deg, #f59e0b, #f97316)"
                                                            : "linear-gradient(90deg, #10b981, #06b6d4)",
                                            }}
                                        />
                                    </div>
                                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                                        Hop level: {c.hop_level}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ color: "#64748b", fontSize: 14, textAlign: "center", padding: 40 }}>
                            Run a simulation to see cascade impact
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
