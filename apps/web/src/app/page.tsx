"use client";

import { SignInButton, useAuth } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { TrainFront, Brain, Globe, Zap, Ticket } from "lucide-react";
import LandingScene3D from "@/components/LandingScene3D";

export default function Home() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 3D Train Background Scene */}
      <LandingScene3D />

      {/* Light overlay to ensure text readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at center, rgba(255,255,255,0.4) 0%, rgba(255, 255, 255, 0.95) 100%)",
          pointerEvents: "none",
          zIndex: 0
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          textAlign: "center",
          zIndex: 1,
          padding: "0 24px",
          maxWidth: 680,
        }}
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: "var(--gradient-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 28px",
            boxShadow: "var(--shadow-glow)",
          }}
        >
          <TrainFront size={40} color="white" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1
            style={{
              fontSize: 52,
              fontWeight: 900,
              lineHeight: 1.1,
              marginBottom: 16,
              background: "linear-gradient(135deg, #0f172a, #dc2626)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            RailWise AI
          </h1>
          <p
            style={{
              fontSize: 18,
              color: "#334155",
              lineHeight: 1.6,
              marginBottom: 8,
              fontWeight: 500,
            }}
          >
            AI-Powered Intelligent Railway Network
          </p>
          <p
            style={{
              fontSize: 14,
              color: "#475569",
              lineHeight: 1.5,
              marginBottom: 36,
              maxWidth: 500,
              margin: "0 auto 36px",
            }}
          >
            Predict delay cascades, optimize routes, analyze congestion hotspots,
            and get AI-powered booking intelligence — all in one command center.
          </p>
        </motion.div>

        {/* Feature Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: 40,
          }}
        >
          {[
            { label: "Temporal Graph AI", icon: <Brain size={16} /> },
            { label: "3D Visualization", icon: <Globe size={16} /> },
            { label: "Delay Cascades", icon: <Zap size={16} /> },
            { label: "Smart Booking", icon: <Ticket size={16} /> },
          ].map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              style={{
                padding: "8px 16px",
                borderRadius: 20,
                background: "rgba(220, 38, 38, 0.08)",
                border: "1px solid rgba(220, 38, 38, 0.2)",
                fontSize: 13,
                fontWeight: 600,
                color: "#dc2626",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {f.icon} {f.label}
            </motion.div>
          ))}
        </motion.div>

        {/* Auth Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={{ display: "flex", gap: 16, justifyContent: "center" }}
        >
          {isLoaded && !isSignedIn && (
            <SignInButton mode="modal">
              <button className="btn-primary" style={{ padding: "14px 36px", fontSize: 16 }}>
                Get Started →
              </button>
            </SignInButton>
          )}
          {isLoaded && isSignedIn && (
            <button
              className="btn-primary"
              style={{ padding: "14px 36px", fontSize: 16 }}
              onClick={() => router.push("/dashboard")}
            >
              Open Dashboard →
            </button>
          )}
        </motion.div>
      </motion.div>

      {/* Bottom gradient */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 200,
          background:
            "linear-gradient(to top, rgba(220, 38, 38, 0.05), transparent)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
