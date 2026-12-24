"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMultiverse } from "@/app/context/MultiverseContext";

/** Full-screen splash panel while the site changes universe. */
export const RealityGlitchOverlay = () => {
    const { isGlitching, dimension } = useMultiverse();

    return (
        <AnimatePresence>
            {isGlitching && (
                <motion.div
                    initial={{ clipPath: "polygon(0 0, 0 0, -20% 100%, -20% 100%)" }}
                    animate={{ clipPath: "polygon(0 0, 120% 0, 100% 100%, -20% 100%)" }}
                    exit={{ clipPath: "polygon(120% 0, 120% 0, 100% 100%, 100% 100%)" }}
                    transition={{ duration: 0.28, ease: [0.76, 0, 0.24, 1] }}
                    className="pointer-events-none fixed inset-0 z-[99999] flex flex-col justify-between overflow-hidden bg-primary p-6 text-[var(--on-primary)] md:p-12"
                >
                    <div className="dots dots-fade-tr absolute inset-0 opacity-30" />
                    <p className="relative font-semibold">REALITY RIFT IN PROGRESS // CALIBRATING FREQUENCY</p>
                    <motion.p
                        initial={{ scale: 0.6, rotate: -9 }}
                        animate={{ scale: 1, rotate: -4 }}
                        transition={{ type: "spring", stiffness: 380, damping: 14 }}
                        className="relative text-center font-sfx text-[clamp(5rem,21vw,20rem)] leading-none text-accent"
                        style={{ textShadow: "0.04em 0.04em 0 var(--color-ink)" }}
                    >
                        {dimension.comicSound}
                    </motion.p>
                    <div className="relative">
                        <p className="font-semibold">QUANTUM TARGET: {dimension.name}</p>
                        <h3 className="display text-6xl md:text-8xl">{dimension.hero}</h3>
                        <p className="mt-2 text-lg font-medium">&quot;{dimension.quote}&quot;</p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
