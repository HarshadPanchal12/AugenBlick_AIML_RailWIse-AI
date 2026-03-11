"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { predictTicket } from "@/lib/api";
import { Ticket } from "lucide-react";

export default function TicketIntelPage() {
    const [waitlistPos, setWaitlistPos] = useState(5);
    const [daysAdvance, setDaysAdvance] = useState(14);
    const [demand, setDemand] = useState("medium");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handlePredict = async () => {
        setLoading(true);
        const res = await predictTicket(waitlistPos, daysAdvance, demand);
        setResult(res);
        setLoading(false);
    };

    const getProbColor = (prob: number) => {
        if (prob >= 70) return "#10b981";
        if (prob >= 40) return "#f59e0b";
        return "#ef4444";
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
                        <Ticket size={32} color="#0f172a" />
                        <span>Ticket Confirmation Intelligence</span>
                    </div>
                </motion.h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                    Predict waitlist confirmation probability and get smart booking guidance
                </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                {/* Input Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{ padding: 28 }}
                >
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 24 }}>
                        Booking Parameters
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <label style={{ fontSize: 12, color: "#475569", marginBottom: 8, display: "block", fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>
                                Waitlist Position
                            </label>
                            <input
                                className="input-field"
                                type="number"
                                value={waitlistPos}
                                onChange={(e) => setWaitlistPos(Number(e.target.value))}
                                min={1}
                                max={100}
                            />
                            <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                                Your position in the waitlist queue (WL/#)
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "#475569", marginBottom: 8, display: "block", fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>
                                Days Before Departure
                            </label>
                            <input
                                className="input-field"
                                type="number"
                                value={daysAdvance}
                                onChange={(e) => setDaysAdvance(Number(e.target.value))}
                                min={0}
                                max={120}
                            />
                            <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                                How many days until the train departure
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "#475569", marginBottom: 8, display: "block", fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>
                                Route Demand Level
                            </label>
                            <select className="input-field" value={demand} onChange={(e) => setDemand(e.target.value)}>
                                <option value="low">Low Demand</option>
                                <option value="medium">Medium Demand</option>
                                <option value="high">High Demand</option>
                            </select>
                        </div>
                        <button className="btn-primary" onClick={handlePredict} disabled={loading} style={{ marginTop: 8 }}>
                            {loading ? "Predicting..." : "Predict Confirmation"}
                        </button>
                    </div>
                </motion.div>

                {/* Result */}
                <AnimatePresence mode="wait">
                    {result ? (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-card"
                            style={{ padding: 28, display: "flex", flexDirection: "column", gap: 24 }}
                        >
                            {/* Probability Gauge */}
                            <div style={{ textAlign: "center" }}>
                                <div style={{ fontSize: 12, color: "#475569", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>
                                    Confirmation Probability
                                </div>
                                <div style={{ position: "relative", width: 180, height: 180, margin: "0 auto" }}>
                                    <svg width="180" height="180" viewBox="0 0 180 180">
                                        {/* Background circle */}
                                        <circle cx="90" cy="90" r="75" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="12" />
                                        {/* Progress circle */}
                                        <circle
                                            cx="90"
                                            cy="90"
                                            r="75"
                                            fill="none"
                                            stroke={getProbColor(result.confirmation_probability)}
                                            strokeWidth="12"
                                            strokeDasharray={`${2 * Math.PI * 75}`}
                                            strokeDashoffset={`${2 * Math.PI * 75 * (1 - result.confirmation_probability / 100)}`}
                                            strokeLinecap="round"
                                            transform="rotate(-90 90 90)"
                                            style={{ filter: `drop-shadow(0 0 8px ${getProbColor(result.confirmation_probability)})`, transition: "all 0.6s ease" }}
                                        />
                                    </svg>
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "50%",
                                            left: "50%",
                                            transform: "translate(-50%, -50%)",
                                            textAlign: "center",
                                        }}
                                    >
                                        <div
                                            style={{
                                                fontSize: 40,
                                                fontWeight: 800,
                                                fontFamily: "var(--font-mono)",
                                                color: getProbColor(result.confirmation_probability),
                                            }}
                                        >
                                            {result.confirmation_probability}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recommendation */}
                            <div
                                style={{
                                    padding: 16,
                                    borderRadius: 12,
                                    background: `rgba(${result.confirmation_probability >= 70 ? "16,185,129" : result.confirmation_probability >= 40 ? "245,158,11" : "239,68,68"}, 0.08)`,
                                    border: `1px solid rgba(${result.confirmation_probability >= 70 ? "16,185,129" : result.confirmation_probability >= 40 ? "245,158,11" : "239,68,68"}, 0.2)`,
                                }}
                            >
                                <div style={{ fontSize: 12, color: "#475569", marginBottom: 6, fontWeight: 500 }}>
                                    AI RECOMMENDATION
                                </div>
                                <div style={{ fontSize: 14, color: "#0f172a", lineHeight: 1.5 }}>
                                    {result.recommendation}
                                </div>
                            </div>

                            {/* Stats */}
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                <div
                                    style={{
                                        padding: 14,
                                        borderRadius: 10,
                                        background: "rgba(0, 0, 0, 0.04)",
                                        textAlign: "center",
                                    }}
                                >
                                    <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>
                                        OPTIMAL BOOKING
                                    </div>
                                    <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "var(--font-mono)", color: "#06b6d4" }}>
                                        {result.optimal_booking_days_advance}d
                                    </div>
                                    <div style={{ fontSize: 10, color: "#475569" }}>days in advance</div>
                                </div>
                                <div
                                    style={{
                                        padding: 14,
                                        borderRadius: 10,
                                        background: "rgba(0, 0, 0, 0.04)",
                                        textAlign: "center",
                                    }}
                                >
                                    <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>
                                        ROUTE DEMAND
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 18,
                                            fontWeight: 700,
                                            color:
                                                result.route_demand === "high"
                                                    ? "#ef4444"
                                                    : result.route_demand === "medium"
                                                        ? "#f59e0b"
                                                        : "#10b981",
                                            textTransform: "capitalize",
                                        }}
                                    >
                                        {result.route_demand}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass-card"
                            style={{
                                padding: 28,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "column",
                                gap: 12,
                            }}
                        >
                            <Ticket size={48} color="#64748b" />
                            <div style={{ color: "#64748b", fontSize: 14, textAlign: "center" }}>
                                Enter your booking details and click <strong>Predict Confirmation</strong> to get AI-powered booking guidance
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
