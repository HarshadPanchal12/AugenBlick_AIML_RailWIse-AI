"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { motion } from "framer-motion";

import { LayoutDashboard, Map, Zap, AlertTriangle, Ticket, TrainFront } from "lucide-react";

const navItems = [
    { label: "Command Center", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
    { label: "Route Planner", href: "/dashboard/routes", icon: <Map size={18} /> },
    { label: "Delay Cascade", href: "/dashboard/cascade", icon: <Zap size={18} /> },
    { label: "Congestion", href: "/dashboard/congestion", icon: <AlertTriangle size={18} /> },
    { label: "Ticket Intel", href: "/dashboard/tickets", icon: <Ticket size={18} /> },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside
            style={{
                width: 260,
                height: "100vh",
                position: "fixed",
                top: 0,
                left: 0,
                background: "rgba(10, 14, 23, 0.95)",
                borderRight: "1px solid rgba(99, 102, 241, 0.12)",
                display: "flex",
                flexDirection: "column",
                padding: "24px 16px",
                zIndex: 50,
                backdropFilter: "blur(20px)",
            }}
        >
            {/* Logo */}
            <Link href="/dashboard" style={{ textDecoration: "none" }}>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginBottom: 40,
                        padding: "0 8px",
                    }}
                >
                    <div
                        style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 20,
                            boxShadow: "0 0 20px rgba(99, 102, 241, 0.4)",
                        }}
                    >
                        <TrainFront size={24} color="white" />
                    </div>
                    <div>
                        <div
                            style={{
                                fontWeight: 800,
                                fontSize: 18,
                                background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            RailWise AI
                        </div>
                        <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 1 }}>
                            INTELLIGENCE TERMINAL
                        </div>
                    </div>
                </div>
            </Link>

            {/* Nav Items */}
            <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
                            <motion.div
                                whileHover={{ x: 4 }}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 12,
                                    padding: "12px 16px",
                                    borderRadius: 10,
                                    fontSize: 14,
                                    fontWeight: isActive ? 600 : 400,
                                    color: isActive ? "#0f172a" : "#475569",
                                    background: isActive
                                        ? "rgba(99, 102, 241, 0.12)"
                                        : "transparent",
                                    borderLeft: isActive
                                        ? "3px solid #6366f1"
                                        : "3px solid transparent",
                                    cursor: "pointer",
                                    transition: "all 0.2s ease",
                                }}
                            >
                                <span style={{ fontSize: 18 }}>{item.icon}</span>
                                {item.label}
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>

            {/* User */}
            <div
                style={{
                    borderTop: "1px solid rgba(0,0,0,0.06)",
                    paddingTop: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "16px 8px 0",
                }}
            >
                <UserButton
                    appearance={{
                        elements: {
                            avatarBox: { width: 36, height: 36 },
                        },
                    }}
                />
                <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>
                        Operator
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>Railway Authority</div>
                </div>
            </div>
        </aside>
    );
}
