"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { fetchNetwork, fetchCongestion, fetchCentrality } from "@/lib/api";
import { Building2, Waypoints, AlertTriangle, ShieldCheck, Target, Flame } from "lucide-react";

const NetworkGraph3D = dynamic(() => import("@/components/NetworkGraph3D"), {
    ssr: false,
    loading: () => <div className="skeleton" style={{ width: "100%", height: 400 }} />,
});

export default function CommandCenter() {
    const [network, setNetwork] = useState<any>(null);
    const [congestion, setCongestion] = useState<any[]>([]);
    const [centrality, setCentrality] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [net, cong, cent] = await Promise.all([
                    fetchNetwork(),
                    fetchCongestion(),
                    fetchCentrality(),
                ]);
                setNetwork(net);
                setCongestion(cong);
                setCentrality(cent);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const stats = [
        {
            label: "Active Stations",
            value: network?.nodes?.length || 0,
            icon: <Building2 size={24} />,
            color: "#6366f1",
        },
        {
            label: "Track Segments",
            value: network?.edges?.length || 0,
            icon: <Waypoints size={24} />,
            color: "#06b6d4",
        },
        {
            label: "Critical Nodes",
            value: congestion.filter((c) => c.risk_level === "CRITICAL").length,
            icon: <AlertTriangle size={24} />,
            color: "#ef4444",
        },
        {
            label: "Network Health",
            value: "98.2%",
            icon: <ShieldCheck size={24} />,
            color: "#10b981",
        },
    ];

    return (
        <div>
            {/* Header */}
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
                    Command Center
                </motion.h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                    Real-time overview of the railway network intelligence system
                </p>
            </div>

            {/* Stats Row */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 16,
                    marginBottom: 24,
                }}
            >
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card stat-card"
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <span className="stat-label">{stat.label}</span>
                            <span style={{ fontSize: 24 }}>{stat.icon}</span>
                        </div>
                        <span className="stat-value">{stat.value}</span>
                    </motion.div>
                ))}
            </div>

            {/* Main Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr",
                    gap: 20,
                }}
            >
                {/* 3D Network Graph */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card"
                    style={{ padding: 0, overflow: "hidden", height: 480 }}
                >
                    <div
                        style={{
                            padding: "16px 20px",
                            borderBottom: "1px solid rgba(0,0,0,0.06)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <div>
                            <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0f172a" }}>
                                Network Topology
                            </h3>
                            <p style={{ fontSize: 11, color: "#64748b" }}>
                                Interactive 3D Railway Graph
                            </p>
                        </div>
                        <div className="badge badge-info">LIVE</div>
                    </div>
                    <div style={{ height: "calc(100% - 60px)" }}>
                        <NetworkGraph3D data={network} />
                    </div>
                </motion.div>

                {/* Right Panel */}
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {/* Vulnerability Scores */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card"
                        style={{ padding: 20 }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Target size={18} color="#0f172a" />
                            <h3
                                style={{
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: "#0f172a",
                                }}
                            >
                                Vulnerability Scores
                            </h3>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {centrality.slice(0, 5).map((c, i) => (
                                <div
                                    key={c.station}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "8px 12px",
                                        borderRadius: 8,
                                        background: "rgba(0, 0, 0, 0.04)",
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <span
                                            style={{
                                                width: 20,
                                                height: 20,
                                                borderRadius: "50%",
                                                background:
                                                    i === 0
                                                        ? "linear-gradient(135deg, #ef4444, #f43f5e)"
                                                        : i < 3
                                                            ? "linear-gradient(135deg, #f59e0b, #f97316)"
                                                            : "linear-gradient(135deg, #10b981, #06b6d4)",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: 10,
                                                fontWeight: 700,
                                                color: "#0f172a",
                                            }}
                                        >
                                            {i + 1}
                                        </span>
                                        <span style={{ fontSize: 13, fontWeight: 500 }}>
                                            {c.station}
                                        </span>
                                    </div>
                                    <span
                                        style={{
                                            fontFamily: "var(--font-mono)",
                                            fontSize: 12,
                                            color: i === 0 ? "#ef4444" : i < 3 ? "#f59e0b" : "#10b981",
                                            fontWeight: 600,
                                        }}
                                    >
                                        {c.centrality_score}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Congestion Hotspots */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card"
                        style={{ padding: 20 }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Flame size={18} color="#0f172a" />
                            <h3
                                style={{
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: "#0f172a",
                                }}
                            >
                                Congestion Hotspots
                            </h3>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {congestion.map((c) => (
                                <div
                                    key={c.station}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "8px 12px",
                                        borderRadius: 8,
                                        background: "rgba(0, 0, 0, 0.04)",
                                    }}
                                >
                                    <span style={{ fontSize: 13 }}>{c.station}</span>
                                    <span
                                        className={`badge badge-${c.risk_level.toLowerCase()}`}
                                    >
                                        {c.risk_level}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
