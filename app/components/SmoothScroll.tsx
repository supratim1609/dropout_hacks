"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";

let lenis: Lenis | null = null;

/** Turns stepped mouse-wheel scrolling into one continuous glide. Touch keeps its native feel. */
export const SmoothScroll = () => {
    const pathname = usePathname();

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        lenis = new Lenis({
            autoRaf: true,
            lerp: 0.11,
            anchors: true,
            // The mobile menu and the loader lock the page
            virtualScroll: () => document.body.style.overflow !== "hidden" && document.documentElement.dataset.seen !== undefined,
        });
        return () => {
            lenis?.destroy();
            lenis = null;
        };
    }, []);

    // Do not carry momentum over to the next page
    useEffect(() => {
        lenis?.stop();
        lenis?.start();
    }, [pathname]);

    return null;
};
