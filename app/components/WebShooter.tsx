"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WebArt } from "./ui/WebArt";

interface WebShot {
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    text: string;
}

export const WebShooter = () => {
    const [shots, setShots] = useState<WebShot[]>([]);
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            // Don't shoot if clicking on interactive elements (buttons, links) to avoid annoying users
            const target = e.target as HTMLElement;
            if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('button') || target.closest('a, [role="button"], [role="dialog"], canvas')) {
                return;
            }

            const id = Date.now();
            const startX = Math.random() > 0.5 ? window.innerWidth : 0;
            const startY = window.innerHeight;
            const comicSounds = ["THWIP!", "THWIP!", "POW!", "SNAP!", "WHOOSH!"];
            const text = comicSounds[Math.floor(Math.random() * comicSounds.length)];

            const newShot = { id, x: e.clientX, y: e.clientY, startX, startY, text };

            setShots((prev) => [...prev, newShot]);

            // Remove shot after animation
            setTimeout(() => {
                setShots((prev) => prev.filter((s) => s.id !== id));
            }, 1000);
        };

        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            <AnimatePresence>
                {shots.map((shot) => (
                    <React.Fragment key={shot.id}>
                        {/* The Web Strand */}
                        <svg className="absolute inset-0 w-full h-full">
                            <motion.line
                                x1={shot.startX}
                                y1={shot.startY}
                                x2={shot.x}
                                y2={shot.y}
                                stroke="white"
                                strokeWidth="2"
                                initial={{ pathLength: 0, opacity: 0.8 }}
                                animate={{ pathLength: 1, opacity: 0 }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                            />
                        </svg>

                        {/* The web it leaves behind */}
                        <motion.div
                            initial={{ scale: 0, opacity: 1, rotate: shot.id % 60 }}
                            animate={{ scale: 1, opacity: [1, 1, 0] }}
                            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute h-44 w-44 text-white drop-shadow-[0_0_1px_black]"
                            style={{ left: shot.x - 88, top: shot.y - 88 }}
                        >
                            <WebArt spokes={11} rings={6} strokeWidth={10} className="h-full w-full" />
                        </motion.div>

                        {/* The Impact Effect */}
                        <motion.div
                            initial={{ opacity: 1, scale: 0, rotate: (shot.id % 30) - 15 }}
                            animate={{ opacity: 0, scale: 1.5, y: -20 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className="absolute font-sfx text-4xl text-accent"
                            style={{
                                left: shot.x,
                                top: shot.y,
                                textShadow: "3px 3px 0 var(--color-ink)"
                            }}
                        >
                            {shot.text}
                        </motion.div>
                    </React.Fragment>
                ))}
            </AnimatePresence>
        </div>
    );
};
