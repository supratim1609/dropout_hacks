"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Gift, Award, Target, Coins, ShieldCheck, Zap, Crown } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { Tilt } from "../components/ui/Tilt";

const trackBounties = [
    { track: "Web3 Dimension", sponsor: "Polygon", amount: "₹15,000", icon: <ShieldCheck /> },
    { track: "Cloud Realm", sponsor: "AWS/Azure", amount: "₹12,000", icon: <Target /> },
    { track: "AI Universe", sponsor: "Anthropic/OpenAI", amount: "₹20,000", icon: <Zap /> },
    { track: "Open Innovation", sponsor: "Devfolio", amount: "Swag Kits", icon: <Coins /> },
];

const TONES = ["bg-paper", "bg-secondary", "bg-accent", "bg-paper"];

const Classified = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <span className="relative inline-block">
        <span aria-hidden="true" className={`display block select-none blur-md ${className}`}>{children}</span>
        <span className="absolute inset-0 flex items-center justify-center">
            <span className="cut-tag -rotate-3 whitespace-nowrap bg-ink px-4 py-2 font-display text-2xl font-black leading-none text-paper">🔒 CLASSIFIED</span>
        </span>
    </span>
);

// Sparkle particle for the reveal
const RevealSparkle = ({ delay, x, y }: { delay: number; x: number; y: number }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0, 1.5, 1, 0], x: x, y: y }}
        transition={{ duration: 1.2, delay, ease: "easeOut" }}
        className="absolute text-2xl md:text-4xl"
        style={{ left: "50%", top: "50%" }}
    >
        ✨
    </motion.div>
);

export default function PrizesPage() {
    const [revealed, setRevealed] = useState(false);
    const [phase, setPhase] = useState<"box" | "opening" | "done">("box");

    useEffect(() => {
        // Phase 1: Show box for 1s
        const t1 = setTimeout(() => setPhase("opening"), 1200);
        // Phase 2: Open lid for 1.5s then done
        const t2 = setTimeout(() => {
            setPhase("done");
            setRevealed(true);
        }, 3200);
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    return (
        <>
            {/* Gift Reveal Overlay */}
            <AnimatePresence>
                {!revealed && (
                    <motion.div
                        key="reveal-overlay"
                        className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink"
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        {/* Background action lines */}
                        <div className="absolute inset-0 overflow-hidden">
                            {phase === "opening" && [...Array(16)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 0.15, scale: 3 }}
                                    transition={{ duration: 1.5, delay: i * 0.05 }}
                                    className="absolute bg-[var(--color-accent)]"
                                    style={{
                                        width: "4px",
                                        height: "50%",
                                        top: "50%",
                                        left: "50%",
                                        transformOrigin: "0 0",
                                        transform: `rotate(${i * 22.5}deg)`,
                                    }}
                                />
                            ))}
                        </div>

                        {/* Gift Box */}
                        <div className="relative">
                            {/* Box body */}
                            <motion.div
                                initial={{ scale: 0, rotate: -10 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                                className="relative"
                            >
                                {/* Gift box base */}
                                <div className="w-48 h-40 md:w-64 md:h-52 bg-[var(--color-primary)] border-[6px] border-ink relative">
                                    {/* Vertical ribbon */}
                                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-[var(--color-accent)] border-x-4 border-ink" />
                                    {/* Horizontal ribbon */}
                                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-8 bg-[var(--color-accent)] border-y-4 border-ink" />
                                </div>

                                {/* Gift box lid */}
                                <motion.div
                                    initial={{ y: 0, rotate: 0 }}
                                    animate={phase === "opening" || phase === "done" ? { y: -120, rotate: -30, opacity: 0 } : { y: 0 }}
                                    transition={{ type: "spring", stiffness: 150, damping: 12 }}
                                    className="absolute -top-10 -left-3 md:-left-4 w-[calc(100%+24px)] md:w-[calc(100%+32px)] origin-left"
                                >
                                    <div className="h-14 md:h-16 bg-[var(--color-primary)] border-[6px] border-ink relative">
                                        {/* Lid ribbon */}
                                        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-[var(--color-accent)] border-x-4 border-ink" />
                                    </div>
                                    {/* Bow */}
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-4xl md:text-5xl">
                                        🎀
                                    </div>
                                </motion.div>

                                {/* Gift icon inside (visible when opening) */}
                                {phase === "opening" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20, scale: 0.5 }}
                                        animate={{ opacity: 1, y: -60, scale: 1.2 }}
                                        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                                        className="absolute top-0 left-1/2 -translate-x-1/2"
                                    >
                                        <Trophy className="w-16 h-16 md:w-20 md:h-20 text-[var(--color-accent)] drop-shadow-[0_0_20px_rgba(255,230,0,0.8)]" fill="var(--color-accent)" />
                                    </motion.div>
                                )}
                            </motion.div>

                            {/* Sparkles on open */}
                            {phase === "opening" && (
                                <>
                                    <RevealSparkle delay={0.2} x={-80} y={-100} />
                                    <RevealSparkle delay={0.3} x={80} y={-120} />
                                    <RevealSparkle delay={0.4} x={-120} y={-40} />
                                    <RevealSparkle delay={0.5} x={120} y={-60} />
                                    <RevealSparkle delay={0.3} x={0} y={-140} />
                                    <RevealSparkle delay={0.6} x={-60} y={-130} />
                                    <RevealSparkle delay={0.5} x={60} y={-30} />
                                </>
                            )}

                            {/* Text label */}
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                className="text-center mt-8 text-white font-black font-[family-name:var(--font-comic)] text-2xl md:text-3xl uppercase"
                            >
                                {phase === "box" ? "A surprise awaits..." : "🎉 THE LOOT! 🎉"}
                            </motion.p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="min-h-screen overflow-hidden bg-ink text-paper">
                <PageHeader
                    title="THE LOOT"
                    lead={
                        <p className="cut-tag relative mb-5 inline-block bg-ink py-2.5 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">
                            <span aria-hidden="true" className="select-none blur-sm">₹1,00,000+ IN PRIZES</span>
                            <span className="absolute inset-0 flex items-center justify-center">🔒 CLASSIFIED</span>
                        </p>
                    }
                >
                    Hack your way to glory and take home the bounty!
                </PageHeader>

                <div className="mx-auto max-w-7xl px-5 pb-28 pt-10 md:px-10 md:pt-16">
                    <h2 className="display text-6xl md:text-8xl">MAIN BOUNTIES</h2>
                    {/* A podium: the winner stands tallest, in the middle */}
                    <div className="mt-10 grid items-end gap-5 text-ink md:grid-cols-[1fr_1.35fr_1fr]">
                        <Tilt className="order-2 md:order-1">
                            <div className="cut-a bg-secondary px-7 pb-10 pt-8 md:min-h-[24rem]">
                                <div className="flex items-start justify-between"><span className="display text-7xl">#2</span><Award className="h-16 w-16" /></div>
                                <h3 className="mb-6 mt-8 font-display text-4xl font-black uppercase leading-none">1st Runner Up</h3>
                                <Classified className="text-7xl">₹30,000</Classified>
                            </div>
                        </Tilt>
                        <Tilt className="order-1 md:order-2">
                            <div className="cut-b relative overflow-hidden bg-accent px-8 pb-12 pt-10 md:min-h-[33rem]">
                                <div className="dots dots-fade-tr absolute inset-0 opacity-20" />
                                <div className="relative flex items-start justify-between"><span className="display text-[9rem]">#1</span><Trophy className="h-28 w-28" strokeWidth={1.75} /></div>
                                <p className="relative mb-7 mt-10 flex items-center gap-3 font-display text-4xl font-black leading-none md:text-5xl"><Crown className="h-9 w-9" /> GRAND CHAMPION</p>
                                <Classified className="text-8xl md:text-9xl">₹50,000</Classified>
                                <p className="relative mt-7 text-lg font-bold">Plus exclusive merch &amp; bragging rights</p>
                            </div>
                        </Tilt>
                        <Tilt className="order-3">
                            <div className="cut-c bg-paper px-7 pb-10 pt-8 md:min-h-[21rem]">
                                <div className="flex items-start justify-between"><span className="display text-7xl">#3</span><Gift className="h-16 w-16" /></div>
                                <h3 className="mb-6 mt-8 font-display text-4xl font-black uppercase leading-none">2nd Runner Up</h3>
                                <Classified className="text-7xl">₹20,000</Classified>
                            </div>
                        </Tilt>
                    </div>

                    <h2 className="display mt-24 text-6xl md:text-8xl">TRACK BOUNTIES</h2>
                    <ul className="mt-10 grid gap-1.5 bg-paper p-1.5 text-ink sm:grid-cols-2 lg:grid-cols-4">
                        {trackBounties.map((bounty, i) => (
                            <li key={bounty.track} className={`flex min-h-72 flex-col p-6 ${TONES[i]}`}>
                                <span className="[&_svg]:h-12 [&_svg]:w-12">{bounty.icon}</span>
                                <h4 className="display mt-auto pt-8 text-5xl">{bounty.track}</h4>
                                <p className="mb-4 mt-2 text-sm font-semibold">
                                    Sponsored by <span aria-hidden="true" className="select-none blur-[4px]">{bounty.sponsor}</span>
                                </p>
                                <span><Classified className="min-w-44 text-5xl">{bounty.amount}</Classified></span>
                            </li>
                        ))}
                    </ul>

                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                    <a href="/" className="btn mt-16">← RETURN TO BASE</a>
                </div>
            </main>
        </>
    );
}
