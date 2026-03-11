"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { chatWithAI } from "@/lib/api";
import { Bot, Send } from "lucide-react";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export default function FloatingChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content:
                "Hello! I'm the **RailWise AI Assistant**. I can help you with:\n\n" +
                "• **Route optimization** – Find the best path between stations\n" +
                "• **Delay predictions** – Check which routes are at risk\n" +
                "• **Ticket guidance** – Get smart booking recommendations\n" +
                "• **Network intelligence** – Identify vulnerable stations\n\n" +
                "How can I help you today?",
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState<"passenger" | "operator">("passenger");
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;
        const userMsg = input.trim();
        setInput("");
        setMessages((m) => [...m, { role: "user", content: userMsg }]);
        setLoading(true);

        try {
            const res = await chatWithAI(userMsg, role);
            setMessages((m) => [...m, { role: "assistant", content: res.response }]);
        } catch {
            setMessages((m) => [
                ...m,
                { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const quickQueries =
        role === "passenger"
            ? ["Best route Dadar to Thane?", "When to book tickets?"]
            : ["Show vulnerable stations", "Predict congestion hotspots"];

    return (
        <>
            {/* Floating Toggle Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        style={{
                            position: "fixed",
                            bottom: 32,
                            right: 32,
                            zIndex: 9999,
                        }}
                    >
                        <button
                            onClick={() => setIsOpen(true)}
                            style={{
                                width: 60,
                                height: 60,
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                border: "none",
                                color: "#0f172a",
                                fontSize: 28,
                                cursor: "pointer",
                                boxShadow: "0 10px 25px rgba(99, 102, 241, 0.4)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Bot size={28} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Expanded Chatbot Dialog */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        style={{
                            position: "fixed",
                            bottom: 32,
                            right: 32,
                            width: 380,
                            height: 600,
                            maxHeight: "85vh",
                            zIndex: 9999,
                            display: "flex",
                            flexDirection: "column",
                            borderRadius: 20,
                            overflow: "hidden",
                            boxShadow: "0 20px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.1)",
                            background: "rgba(255, 255, 255, 0.95)",
                            backdropFilter: "blur(20px)",
                        }}
                    >
                        {/* Header */}
                        <div
                            style={{
                                padding: "16px 20px",
                                background: "linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.1))",
                                borderBottom: "1px solid rgba(0,0,0,0.08)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <Bot size={24} color="#0f172a" />
                                <div>
                                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                                        RailWise Assistant
                                    </div>
                                    <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                                        <button
                                            onClick={() => setRole("passenger")}
                                            style={{
                                                background: role === "passenger" ? "rgba(99, 102, 241, 0.2)" : "transparent",
                                                border: `1px solid ${role === "passenger" ? "rgba(99, 102, 241, 0.4)" : "rgba(0,0,0,0.1)"}`,
                                                color: role === "passenger" ? "#818cf8" : "#475569",
                                                padding: "2px 8px",
                                                borderRadius: 12,
                                                fontSize: 10,
                                                cursor: "pointer",
                                            }}
                                        >
                                            Passenger
                                        </button>
                                        <button
                                            onClick={() => setRole("operator")}
                                            style={{
                                                background: role === "operator" ? "rgba(6, 182, 212, 0.2)" : "transparent",
                                                border: `1px solid ${role === "operator" ? "rgba(6, 182, 212, 0.4)" : "rgba(0,0,0,0.1)"}`,
                                                color: role === "operator" ? "#22d3ee" : "#475569",
                                                padding: "2px 8px",
                                                borderRadius: 12,
                                                fontSize: 10,
                                                cursor: "pointer",
                                            }}
                                        >
                                            Operator
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#475569",
                                    cursor: "pointer",
                                    fontSize: 20,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 32,
                                    height: 32,
                                    borderRadius: "50%",
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Messages */}
                        <div
                            style={{
                                flex: 1,
                                overflowY: "auto",
                                padding: "20px",
                                display: "flex",
                                flexDirection: "column",
                                gap: 16,
                            }}
                        >
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{
                                        display: "flex",
                                        justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                                    }}
                                >
                                    <div
                                        className={msg.role === "assistant" ? "markdown-body" : ""}
                                        style={{
                                            maxWidth: "85%",
                                            padding: "12px 16px",
                                            borderRadius:
                                                msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                                            background:
                                                msg.role === "user"
                                                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                                                    : "rgba(0, 0, 0, 0.04)",
                                            border:
                                                msg.role === "assistant"
                                                    ? "1px solid rgba(99, 102, 241, 0.15)"
                                                    : "none",
                                            fontSize: 13,
                                            lineHeight: 1.5,
                                            color: "#0f172a",
                                        }}
                                    >
                                        {msg.role === "assistant" ? (
                                            <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                                                {msg.content}
                                            </ReactMarkdown>
                                        ) : (
                                            msg.content
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    style={{ display: "flex", gap: 6, padding: "8px 0" }}
                                >
                                    {[0, 1, 2].map((i) => (
                                        <motion.div
                                            key={i}
                                            animate={{ y: [0, -6, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                                            style={{
                                                width: 6,
                                                height: 6,
                                                borderRadius: "50%",
                                                background: "#6366f1",
                                            }}
                                        />
                                    ))}
                                </motion.div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Quick Queries */}
                        <div
                            style={{
                                padding: "8px 16px",
                                borderTop: "1px solid rgba(0,0,0,0.06)",
                                display: "flex",
                                gap: 8,
                                overflowX: "auto",
                            }}
                        >
                            {quickQueries.map((q) => (
                                <button
                                    key={q}
                                    onClick={() => setInput(q)}
                                    style={{
                                        background: "rgba(99, 102, 241, 0.1)",
                                        border: "1px solid rgba(99, 102, 241, 0.2)",
                                        color: "#818cf8",
                                        padding: "6px 12px",
                                        borderRadius: 12,
                                        fontSize: 11,
                                        whiteSpace: "nowrap",
                                        cursor: "pointer",
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>

                        {/* Input */}
                        <div
                            style={{
                                padding: "16px",
                                borderTop: "1px solid rgba(0,0,0,0.08)",
                                display: "flex",
                                gap: 12,
                                background: "rgba(0, 0, 0, 0.04)",
                            }}
                        >
                            <input
                                style={{
                                    flex: 1,
                                    background: "rgba(0,0,0,0.2)",
                                    border: "1px solid rgba(0,0,0,0.1)",
                                    borderRadius: 12,
                                    padding: "10px 14px",
                                    color: "#0f172a",
                                    fontSize: 13,
                                    outline: "none",
                                }}
                                placeholder="Ask RailWise AI..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            />
                            <button
                                onClick={handleSend}
                                disabled={loading}
                                style={{
                                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                    border: "none",
                                    borderRadius: 12,
                                    width: 40,
                                    height: 40,
                                    color: "#0f172a",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: loading ? "not-allowed" : "pointer",
                                    opacity: loading ? 0.7 : 1,
                                }}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
