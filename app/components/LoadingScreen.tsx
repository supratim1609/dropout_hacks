"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./ui/Logo";

const announceReady = () => {
    document.documentElement.dataset.ready = "true";
    window.dispatchEvent(new Event("dropout:ready"));
};

export const LoadingScreen = ({ children }: { children: React.ReactNode }) => {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const seen = sessionStorage.getItem("hasSeenLoader");
        const timer = setTimeout(() => {
            setIsLoading(false);
            sessionStorage.setItem("hasSeenLoader", "true");
            announceReady();
        }, seen ? 0 : 1000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        className="fixed inset-0 z-[99999] overflow-hidden bg-ink"
                        exit={{ y: "-100%", transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
                    >
                        <div className="dots dots-fade-bl absolute inset-0 text-primary opacity-50" />
                        {/* The logo drops in on a strand */}
                        <motion.div
                            className="absolute left-1/2 top-0 flex h-[56%] flex-col items-center"
                            initial={{ x: "-50%", y: "-100%" }}
                            animate={{ x: "-50%", y: 0 }}
                            transition={{ type: "spring", stiffness: 150, damping: 14 }}
                        >
                            <span className="w-[3px] flex-1 bg-paper" />
                            <Logo width={300} priority />
                        </motion.div>
                        <motion.p
                            className="absolute inset-x-0 top-[64%] text-center font-display text-2xl font-black text-paper"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.25 }}
                        >
                            INITIALIZING MULTIVERSE...
                        </motion.p>
                        <motion.span
                            className="absolute bottom-0 left-0 h-2 w-full origin-left bg-accent"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.95, ease: "easeInOut" }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <div className={isLoading ? "h-screen overflow-hidden" : ""}>{children}</div>
        </>
    );
};
