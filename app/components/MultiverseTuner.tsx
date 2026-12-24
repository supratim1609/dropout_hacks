"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMultiverse } from "@/app/context/MultiverseContext";
import { multiverseAudio } from "@/app/lib/multiverseAudio";
import { Volume2, VolumeX, ChevronUp, ChevronDown } from "lucide-react";

export const MultiverseTuner = () => {
    const { dimension, setDimension, soundEnabled, toggleSound, allDimensions } = useMultiverse();
    const [isExpanded, setIsExpanded] = useState<boolean>(false);

    // Keyboard shortcut listeners (1, 2, 3, 4) to shift realities
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Only trigger if not typing in an input or textarea
            const target = e.target as HTMLElement;
            if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

            if (e.key === "1") setDimension("earth-1610");
            else if (e.key === "2") setDimension("earth-65");
            else if (e.key === "3") setDimension("earth-138");
            else if (e.key === "4") setDimension("earth-42");
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [setDimension]);

    return (
        <aside aria-label="Multiverse Dimension Tuner" className="fixed bottom-4 right-4 z-[8000] flex select-none flex-col items-end">
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 24 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="mb-2 w-[calc(100vw-2rem)] max-w-sm border-[3px] border-paper bg-ink p-4 text-paper"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <span className="font-display text-2xl font-black leading-none">MULTIVERSE GIZMO v2.0</span>
                            <button
                                onClick={toggleSound}
                                title={soundEnabled ? "Mute audio" : "Enable audio"}
                                className="flex items-center gap-1.5 bg-paper/10 px-2.5 py-2 text-xs font-bold hover:bg-paper hover:text-ink"
                            >
                                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                                {soundEnabled ? "SFX ON" : "MUTED"}
                            </button>
                        </div>

                        <div className="space-y-1.5">
                            {allDimensions.map((dim, idx) => {
                                const isActive = dim.id === dimension.id;
                                return (
                                    <button
                                        key={dim.id}
                                        aria-pressed={isActive}
                                        onClick={() => {
                                            setDimension(dim.id);
                                            multiverseAudio.playClick();
                                        }}
                                        className={`flex w-full items-stretch text-left transition-colors ${isActive ? "bg-paper text-ink" : "bg-paper/10 hover:bg-paper/20"}`}
                                    >
                                        {/* Ink swatches preview the universe */}
                                        <span aria-hidden="true" className="flex w-9 shrink-0 flex-col">
                                            <span className="flex-1" style={{ background: dim.colors.primary }} />
                                            <span className="flex-1" style={{ background: dim.colors.secondary }} />
                                            <span className="flex-1" style={{ background: dim.colors.accent }} />
                                        </span>
                                        <span className="min-w-0 flex-1 px-3 py-2">
                                            <span className="block font-bold leading-tight">
                                                {dim.emoji} {dim.name} <span className="font-medium">({dim.hero})</span>
                                            </span>
                                            <span className="block truncate text-xs opacity-80">{dim.tagline}</span>
                                        </span>
                                        <span className="self-center pr-3 text-xs font-bold opacity-80">KEY {idx + 1}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs font-semibold text-paper/80">
                            <span>{dimension.badgeLabel}</span>
                            <span>Press 1-4 anytime</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                aria-label={`${dimension.name}, ${dimension.hero}`}
                aria-expanded={isExpanded}
                onClick={() => {
                    setIsExpanded(!isExpanded);
                    multiverseAudio.playClick();
                }}
                className="flex items-center gap-2.5 border-[3px] border-paper bg-ink py-1.5 pl-3 pr-2 text-left text-paper transition-colors hover:border-accent"
            >
                <span className="text-lg">{dimension.emoji}</span>
                <span className="hidden text-xs leading-tight sm:block">
                    <span className="block font-bold">{dimension.name} <span className="font-medium opacity-80">{dimension.code}</span></span>
                    <span className="block opacity-80">{dimension.hero}</span>
                </span>
                {isExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
            </button>
        </aside>
    );
};
