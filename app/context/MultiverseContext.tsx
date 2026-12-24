"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { multiverseAudio } from "@/app/lib/multiverseAudio";

export interface MultiverseDimension {
    id: "earth-1610" | "earth-65" | "earth-138" | "earth-42";
    code: string;
    name: string;
    hero: string;
    tagline: string;
    quote: string;
    emoji: string;
    badgeLabel: string;
    comicSound: string;
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        bg: string;
        cardBg: string;
        borderGlow: string;
        halftoneDot: string;
        textHighlight: string;
    };
    gradient: string;
}

export const MULTIVERSE_DIMENSIONS: Record<string, MultiverseDimension> = {
    "earth-1610": {
        id: "earth-1610",
        code: "1610",
        name: "Earth-1610",
        hero: "Miles Morales",
        tagline: "BROOKLYN ANOMALY",
        quote: "Nah, I'mma do my own thing.",
        emoji: "⚡",
        badgeLabel: "VENOM ACTIVE",
        comicSound: "THWIP!",
        colors: {
            primary: "#FF0033",
            secondary: "#00D2FF",
            accent: "#FFE600",
            bg: "#05060f",
            cardBg: "rgba(10, 14, 28, 0.78)",
            borderGlow: "rgba(255, 0, 51, 0.45)",
            halftoneDot: "rgba(0, 210, 255, 0.22)",
            textHighlight: "#00D2FF"
        },
        gradient: "from-[#FF0033] via-[#00D2FF] to-[#FFE600]"
    },
    "earth-65": {
        id: "earth-65",
        code: "065",
        name: "Earth-65",
        hero: "Spider-Gwen",
        tagline: "GHOST-SPIDER // THE MARY JANES",
        quote: "I play the drums. And I hit back hard.",
        emoji: "🌸",
        badgeLabel: "GWEN-BEAT",
        comicSound: "BA-DUM!",
        colors: {
            primary: "#EC4899",
            secondary: "#06B6D4",
            accent: "#F8FAFC",
            bg: "#090416",
            cardBg: "rgba(24, 12, 42, 0.78)",
            borderGlow: "rgba(236, 72, 153, 0.45)",
            halftoneDot: "rgba(236, 72, 153, 0.22)",
            textHighlight: "#F472B6"
        },
        gradient: "from-[#EC4899] via-[#06B6D4] to-[#F8FAFC]"
    },
    "earth-138": {
        id: "earth-138",
        code: "138",
        name: "Earth-138",
        hero: "Spider-Punk",
        tagline: "ANARCHY IN THE MULTIVERSE",
        quote: "I don't believe in consistency. Or your rules.",
        emoji: "🎸",
        badgeLabel: "NO RULES",
        comicSound: "CRUNCH!",
        colors: {
            primary: "#84CC16",
            secondary: "#F43F5E",
            accent: "#F1F5F9",
            bg: "#09090b",
            cardBg: "rgba(24, 24, 27, 0.88)",
            borderGlow: "rgba(132, 204, 22, 0.5)",
            halftoneDot: "rgba(132, 204, 22, 0.25)",
            textHighlight: "#A3E635"
        },
        gradient: "from-[#84CC16] via-[#F43F5E] to-[#F1F5F9]"
    },
    "earth-42": {
        id: "earth-42",
        code: "042",
        name: "Earth-42",
        hero: "Prowler Miles",
        tagline: "THE PROWLER PROTOCOL",
        quote: "You're in the wrong dimension, brother.",
        emoji: "🟣",
        badgeLabel: "PROWLER LOCK",
        comicSound: "SCREEECH!",
        colors: {
            primary: "#A855F7",
            secondary: "#10B981",
            accent: "#38BDF8",
            bg: "#04020a",
            cardBg: "rgba(18, 8, 30, 0.82)",
            borderGlow: "rgba(168, 85, 247, 0.5)",
            halftoneDot: "rgba(16, 185, 129, 0.22)",
            textHighlight: "#C084FC"
        },
        gradient: "from-[#A855F7] via-[#10B981] to-[#38BDF8]"
    }
};

interface MultiverseContextType {
    dimension: MultiverseDimension;
    setDimension: (id: "earth-1610" | "earth-65" | "earth-138" | "earth-42") => void;
    isGlitching: boolean;
    soundEnabled: boolean;
    toggleSound: () => void;
    allDimensions: MultiverseDimension[];
}

const MultiverseContext = createContext<MultiverseContextType | undefined>(undefined);

export const MultiverseProvider = ({ children }: { children: ReactNode }) => {
    const [dimension, setDimensionState] = useState<MultiverseDimension>(MULTIVERSE_DIMENSIONS["earth-1610"]);
    const [isGlitching, setIsGlitching] = useState<boolean>(false);
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

    // Load persisted state on mount
    useEffect(() => {
        try {
            const savedDim = localStorage.getItem("dropout_multiverse_dim");
            if (savedDim && MULTIVERSE_DIMENSIONS[savedDim]) {
                setDimensionState(MULTIVERSE_DIMENSIONS[savedDim]);
                applyThemeCssVars(MULTIVERSE_DIMENSIONS[savedDim]);
            } else {
                applyThemeCssVars(MULTIVERSE_DIMENSIONS["earth-1610"]);
            }

            const savedSound = localStorage.getItem("dropout_sound_enabled");
            if (savedSound !== null) {
                const isEnabled = savedSound === "true";
                setSoundEnabled(isEnabled);
                multiverseAudio.setMuted(!isEnabled);
            }
        } catch {
            applyThemeCssVars(MULTIVERSE_DIMENSIONS["earth-1610"]);
        }
    }, []);

    const applyThemeCssVars = (dim: MultiverseDimension) => {
        if (typeof document === "undefined") return;
        const root = document.documentElement;
        root.style.setProperty("--color-comic-red", dim.colors.primary);
        root.style.setProperty("--color-comic-blue", dim.colors.secondary);
        root.style.setProperty("--color-comic-yellow", dim.colors.accent);
        root.style.setProperty("--color-comic-dark", dim.colors.bg);
        root.style.setProperty("--color-dim-primary", dim.colors.primary);
        root.style.setProperty("--color-dim-secondary", dim.colors.secondary);
        root.style.setProperty("--color-dim-accent", dim.colors.accent);
        root.style.setProperty("--color-dim-bg", dim.colors.bg);
        root.style.setProperty("--color-dim-card", dim.colors.cardBg);
        root.style.setProperty("--color-dim-border-glow", dim.colors.borderGlow);
        root.style.setProperty("--color-dim-halftone", dim.colors.halftoneDot);
        root.style.setProperty("--color-dim-highlight", dim.colors.textHighlight);
        root.setAttribute("data-dimension", dim.id);
    };

    const setDimension = (id: "earth-1610" | "earth-65" | "earth-138" | "earth-42") => {
        const nextDim = MULTIVERSE_DIMENSIONS[id];
        if (!nextDim || nextDim.id === dimension.id) return;

        // Trigger reality glitch state
        setIsGlitching(true);
        multiverseAudio.playDimensionShift(id);

        setTimeout(() => {
            setDimensionState(nextDim);
            applyThemeCssVars(nextDim);
            try {
                localStorage.setItem("dropout_multiverse_dim", id);
            } catch {
                // Ignore
            }
        }, 120);

        setTimeout(() => {
            setIsGlitching(false);
        }, 550);
    };

    const toggleSound = () => {
        const nextState = !soundEnabled;
        setSoundEnabled(nextState);
        multiverseAudio.setMuted(!nextState);
        if (nextState) {
            multiverseAudio.playClick();
        }
        try {
            localStorage.setItem("dropout_sound_enabled", String(nextState));
        } catch {
            // Ignore
        }
    };

    return (
        <MultiverseContext.Provider
            value={{
                dimension,
                setDimension,
                isGlitching,
                soundEnabled,
                toggleSound,
                allDimensions: Object.values(MULTIVERSE_DIMENSIONS)
            }}
        >
            {children}
        </MultiverseContext.Provider>
    );
};

export const useMultiverse = () => {
    const context = useContext(MultiverseContext);
    if (!context) {
        throw new Error("useMultiverse must be used within a MultiverseProvider");
    }
    return context;
};
