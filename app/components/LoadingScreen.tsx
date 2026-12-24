"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { LOADER_SEEN, loaderStart } from "../lib/loader";
import { Logo } from "./ui/Logo";

/** Shortest and longest chase before the glass is hit */
const MIN_MS = 2700;
const MAX_MS = 4600;
const PLAIN_MS = 900;
const EXIT_MS = 450;

/** Plays once per visitor: a chase through the web that ends by breaking the screen open onto the site. */
export const LoadingScreen = ({ children }: { children: React.ReactNode }) => {
    const [phase, setPhase] = useState<"on" | "hit" | "out" | "gone">("on");
    const done = useRef(false);

    const finish = useCallback(() => {
        if (done.current) return;
        done.current = true;
        const page = document.documentElement;
        const returning = page.dataset.seen !== undefined;
        const film = page.dataset.loader === "gl" ? window.__loader : undefined;
        try { localStorage.setItem(LOADER_SEEN, "1"); } catch { /* private mode: it plays again next time */ }

        let opened = false;
        const open = () => {
            if (opened) return;
            opened = true;
            page.dataset.seen = "";
            page.dataset.ready = "true";
            window.dispatchEvent(new Event("dropout:ready"));
            setPhase(returning ? "gone" : "out");
        };
        const end = () => {
            open();
            setPhase("gone");
            film?.worker.terminate();
            delete window.__loader;
        };
        if (returning) return end();
        if (!film) { open(); setTimeout(end, EXIT_MS); return; }

        setPhase("hit");
        film.worker.addEventListener("message", ({ data }) => { if (data === "open") open(); else end(); });
        film.worker.postMessage({ hit: true });
        // A hidden tab or a lost graphics context must never keep anyone out
        setTimeout(open, 2200);
        setTimeout(end, 3800);
    }, []);

    useEffect(() => {
        const page = document.documentElement;
        const returning = page.dataset.seen !== undefined;
        const film = page.dataset.loader === "gl";
        const began = window.__loader?.at ?? performance.now();
        const left = (ms: number) => Math.max(0, ms - (performance.now() - began));
        // The 3D opening warms up behind the loader, so it starts without a hitch
        const hasScene = film && !!document.querySelector("[data-hero-copy]");
        const timers = [setTimeout(finish, returning || page.dataset.skip !== undefined ? 0 : !film ? PLAIN_MS : left(hasScene ? MAX_MS : MIN_MS))];
        const warm = () => { timers.push(setTimeout(finish, left(MIN_MS))); };
        if (!returning && hasScene) {
            if (page.dataset.scene) warm();
            else window.addEventListener("dropout:scene", warm, { once: true });
        }
        window.addEventListener("keydown", finish);
        window.addEventListener("dropout:nofilm", finish);
        return () => {
            timers.forEach(clearTimeout);
            window.removeEventListener("dropout:scene", warm);
            window.removeEventListener("keydown", finish);
            window.removeEventListener("dropout:nofilm", finish);
        };
    }, [finish]);

    return (
        <>
            {phase !== "gone" && (
                <div className="loader" data-phase={phase} onClick={finish}>
                    <canvas id="loader-canvas" className="loader-canvas" aria-hidden="true" />
                    <script dangerouslySetInnerHTML={{ __html: loaderStart }} />
                    <div className="loader-logo"><Logo width={300} priority /></div>
                    <p className="loader-text cut-tag bg-ink py-3 pl-5 pr-7 font-display text-2xl font-black leading-none text-paper md:text-3xl">INITIALIZING MULTIVERSE...</p>
                </div>
            )}
            <div className="loader-lock">{children}</div>
        </>
    );
};
