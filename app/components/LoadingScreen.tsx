"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LOADER_SEEN } from "../lib/loader";
import { Logo } from "./ui/Logo";
import { WebArt } from "./ui/WebArt";

const MIN_MS = 1900;
const MAX_MS = 3600;
const EXIT_MS = 850;
const WEDGES = 8;

/** Eight slices of a web that meet in the middle of the screen */
const wedge = (i: number) => {
    const at = (turn: number) => {
        const a = (turn / WEDGES) * Math.PI * 2;
        return `${(50 + Math.cos(a) * 100).toFixed(2)}% ${(50 + Math.sin(a) * 100).toFixed(2)}%`;
    };
    // The small overlap hides hairlines between slices
    return `polygon(50% 50%, ${at(i - 0.01)}, ${at(i + 0.5)}, ${at(i + 1.01)})`;
};

/** Plays once per visitor: three universes wipe past, a web snaps shut over them, then it bursts open onto the site. */
export const LoadingScreen = ({ children }: { children: React.ReactNode }) => {
    const [phase, setPhase] = useState<"on" | "out" | "gone">("on");
    const done = useRef(false);

    const finish = useCallback(() => {
        if (done.current) return;
        done.current = true;
        const page = document.documentElement;
        const returning = page.dataset.seen !== undefined;
        try { localStorage.setItem(LOADER_SEEN, "1"); } catch { /* private mode: it plays again next time */ }
        page.dataset.seen = "";
        page.dataset.ready = "true";
        window.dispatchEvent(new Event("dropout:ready"));
        setPhase(returning ? "gone" : "out");
        if (!returning) setTimeout(() => setPhase("gone"), EXIT_MS);
    }, []);

    useEffect(() => {
        const page = document.documentElement;
        const returning = page.dataset.seen !== undefined;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // The 3D opening warms up behind the loader, so it starts without a hitch
        const hasScene = !!document.querySelector("[data-hero-copy]") && !calm;
        const started = performance.now();
        const timers = [setTimeout(finish, returning ? 0 : calm ? 700 : hasScene ? MAX_MS : MIN_MS)];
        const warm = () => { timers.push(setTimeout(finish, Math.max(0, MIN_MS - (performance.now() - started)))); };
        if (!returning && hasScene) {
            if (page.dataset.scene) warm();
            else window.addEventListener("dropout:scene", warm, { once: true });
        }
        return () => {
            timers.forEach(clearTimeout);
            window.removeEventListener("dropout:scene", warm);
        };
    }, [finish]);

    return (
        <>
            {phase !== "gone" && (
                <div className="loader" data-out={phase === "out" || undefined} onClick={finish}>
                    <div className="loader-wipe bg-accent text-ink" style={{ "--from": "-130%", "--lean": "-14deg", animationDelay: "0.1s" } as React.CSSProperties}><span className="dots absolute inset-0 opacity-20" /></div>
                    <div className="loader-wipe bg-secondary text-ink" style={{ "--from": "130%", "--lean": "-14deg", animationDelay: "0.45s" } as React.CSSProperties}><span className="dots absolute inset-0 opacity-20" /></div>
                    <div className="loader-wipe bg-primary text-ink" style={{ "--from": "-130%", "--lean": "14deg", animationDelay: "0.8s" } as React.CSSProperties}><span className="dots absolute inset-0 opacity-25" /></div>
                    {Array.from({ length: WEDGES }, (_, i) => {
                        const a = ((i + 0.5) / WEDGES) * Math.PI * 2;
                        return (
                            <div key={i} className="loader-wedge" style={{ "--ux": Math.cos(a).toFixed(3), "--uy": Math.sin(a).toFixed(3), "--spin": `${i % 2 ? 24 : -24}deg` } as React.CSSProperties}>
                                <div className="absolute inset-0 bg-ink text-paper" style={{ clipPath: wedge(i) }}>
                                    <WebArt className="absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 opacity-60" strokeWidth={1.6} spokes={16} rings={12} />
                                </div>
                            </div>
                        );
                    })}
                    <div className="loader-logo">
                        <Logo width={340} priority />
                    </div>
                    <p className="loader-text font-display text-2xl font-black md:text-3xl">INITIALIZING MULTIVERSE...</p>
                </div>
            )}
            <div className="loader-lock">{children}</div>
        </>
    );
};
