"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchCongestion, fetchCentrality } from "@/lib/api";
import { Flame } from "lucide-react";

export default function CongestionPage() {
    const [congestion, setCongestion] = useState<any[]>([]);
    const [centrality, setCentrality] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([fetchCongestion(), fetchCentrality()])
            .then(([c, v]) => {
                setCongestion(c);
                setCentrality(v);
            })
            .finally(() => setLoading(false));
    }, []);

    const maxCentrality = Math.max(...centrality.map((c) => c.centrality_score), 1);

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
                        <Flame size={32} color="#0f172a" />
                        <span>Congestion & Vulnerability Analysis</span>
                    </div>
                </motion.h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                    Identify congestion hotspots and critical infrastructure nodes using centrality analysis
                </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                {/* Congestion Hotspots */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{ padding: 24 }}
                >
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 20 }}>
                        Station Congestion Risk
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {congestion.map((c, i) => (
                            <motion.div
                                key={c.station}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.08 }}
                                style={{
                                    padding: "16px 18px",
                                    borderRadius: 12,
                                    background: "rgba(0, 0, 0, 0.04)",
                                    border: `1px solid ${c.risk_level === "CRITICAL"
                                        ? "rgba(239, 68, 68, 0.25)"
                                        : c.risk_level === "HIGH"
                                            ? "rgba(245, 158, 11, 0.2)"
                                            : "rgba(0,0,0,0.04)"
                                        }`,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <div>
                                    <div style={{ fontSize: 15, fontWeight: 600 }}>{c.station}</div>
                                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                                        {c.connections} active connections
                                    </div>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                    <div
                                        style={{
                                            width: 80,
                                            height: 6,
                                            borderRadius: 3,
                                            background: "rgba(0,0,0,0.05)",
                                            overflow: "hidden",
                                        }}
                                    >
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(c.connections / (congestion[0]?.connections || 1)) * 100}%` }}
                                            transition={{ delay: i * 0.1, duration: 0.5 }}
                                            style={{
                                                height: "100%",
                                                borderRadius: 3,
                                                background:
                                                    c.risk_level === "CRITICAL"
                                                        ? "linear-gradient(90deg, #ef4444, #f43f5e)"
                                                        : c.risk_level === "HIGH"
                                                            ? "linear-gradient(90deg, #f59e0b, #f97316)"
                                                            : "linear-gradient(90deg, #10b981, #06b6d4)",
                                            }}
                                        />
                                    </div>
                                    <span className={`badge badge-${c.risk_level.toLowerCase()}`}>
                                        {c.risk_level}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Centrality / Vulnerability */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card"
                    style={{ padding: 24 }}
                >
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 8 }}>
                        Network Vulnerability Score
                    </h3>
                    <p style={{ fontSize: 12, color: "#64748b", marginBottom: 20 }}>
                        Betweenness centrality – stations that appear most on shortest paths
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {centrality.map((c, i) => (
                            <motion.div
                                key={c.station}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.08 }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        marginBottom: 6,
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <span
                                            style={{
                                                width: 24,
                                                height: 24,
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
                                                fontSize: 11,
                                                fontWeight: 800,
                                                color: "#0f172a",
                                            }}
                                        >
                                            {i + 1}
                                        </span>
                                        <span style={{ fontSize: 14, fontWeight: 500 }}>{c.station}</span>
                                    </div>
                                    <span
                                        style={{
                                            fontFamily: "var(--font-mono)",
                                            fontSize: 14,
                                            fontWeight: 700,
                                            color: i === 0 ? "#ef4444" : i < 3 ? "#f59e0b" : "#475569",
                                        }}
                                    >
                                        {c.centrality_score}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        width: "100%",
                                        height: 8,
                                        borderRadius: 4,
                                        background: "rgba(0,0,0,0.04)",
                                        overflow: "hidden",
                                    }}
                                >
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(c.centrality_score / maxCentrality) * 100}%` }}
                                        transition={{ delay: i * 0.1, duration: 0.6 }}
                                        style={{
                                            height: "100%",
                                            borderRadius: 4,
                                            background:
                                                i === 0
                                                    ? "linear-gradient(90deg, #ef4444, #f43f5e)"
                                                    : i < 3
                                                        ? "linear-gradient(90deg, #f59e0b, #f97316)"
                                                        : "linear-gradient(90deg, #10b981, #06b6d4)",
                                        }}
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
