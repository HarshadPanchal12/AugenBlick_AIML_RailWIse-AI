"use client";

import Sidebar from "@/components/Sidebar";
import FloatingChatbot from "@/components/FloatingChatbot";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar />
            <main
                style={{
                    marginLeft: 260,
                    flex: 1,
                    padding: "32px 40px",
                    background: "var(--bg-primary)",
                    minHeight: "100vh",
                }}
            >
                {children}
            </main>
            <FloatingChatbot />
        </div>
    );
}
