"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMultiverse } from "@/app/context/MultiverseContext";
import type { RiftScene } from "@/app/lib/three/riftScene";
import { WebArt } from "./ui/WebArt";

/** Mounts the 3D scene. `track` is the tall hero element whose scroll drives the dive. */
export const HeroCanvas = ({ track }: { track: React.RefObject<HTMLElement | null> }) => {
    const { dimension } = useMultiverse();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<RiftScene | null>(null);
    const paletteRef = useRef(dimension.colors);
    const [state, setState] = useState<"loading" | "live" | "failed">("loading");

    useEffect(() => {
        paletteRef.current = dimension.colors;
        sceneRef.current?.setPalette(dimension.colors);
    }, [dimension]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const section = track.current;
        if (!canvas || !section) return;
        let gone = false;
        let cleanup = () => {};

        // three.js loads after the headline is on screen
        import("@/app/lib/three/riftScene")
            .then(async ({ RiftScene }) => {
                if (gone) return;
                const scene = new RiftScene(canvas, {
                    palette: paletteRef.current,
                    compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
                    still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
                });
                cleanup = () => scene.dispose();
                await scene.warm();
                if (gone) return;
                document.documentElement.dataset.scene = "ready";
                window.dispatchEvent(new Event("dropout:scene"));
                sceneRef.current = scene;
                scene.setPalette(paletteRef.current);

                const measure = () => scene.resize(canvas.clientWidth, canvas.clientHeight);
                const scroll = () => {
                    // On phones the copy is taller than the screen: let it scroll past before diving
                    const copy = section.querySelector<HTMLElement>("[data-hero-copy]");
                    const hold = Math.max(0, (copy?.offsetHeight ?? 0) - window.innerHeight);
                    const room = section.offsetHeight - window.innerHeight - hold;
                    const dive = Math.min(1, Math.max(0, (-section.getBoundingClientRect().top - hold) / Math.max(1, room)));
                    scene.setProgress(dive);
                    section.style.setProperty("--dive", dive.toFixed(3));
                };
                const point = (e: PointerEvent) => scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
                const intro = () => scene.playIntro();
                measure();
                scroll();

                const sizes = new ResizeObserver(measure);
                sizes.observe(canvas);
                let onScreen = true;
                const run = () => (onScreen && !document.hidden ? scene.start() : scene.stop());
                const seen = new IntersectionObserver(([entry]) => {
                    onScreen = entry.isIntersecting;
                    run();
                });
                seen.observe(section);
                window.addEventListener("scroll", scroll, { passive: true });
                window.addEventListener("pointermove", point, { passive: true });
                document.addEventListener("visibilitychange", run);
                window.addEventListener("dropout:ready", intro);
                if (document.documentElement.dataset.ready) intro();
                setState("live");

                cleanup = () => {
                    sizes.disconnect();
                    seen.disconnect();
                    window.removeEventListener("scroll", scroll);
                    window.removeEventListener("pointermove", point);
                    document.removeEventListener("visibilitychange", run);
                    window.removeEventListener("dropout:ready", intro);
                    scene.dispose();
                    sceneRef.current = null;
                };
            })
            .catch(() => {
                window.dispatchEvent(new Event("dropout:scene"));
                if (!gone) setState("failed");
            });

        return () => {
            gone = true;
            cleanup();
        };
    }, [track]);

    return (
        <div aria-hidden="true" className="absolute inset-0 bg-ink">
            {state === "failed" && <WebArt className="absolute right-[-10%] top-[-10%] w-[900px] text-primary" />}
            <canvas ref={canvasRef} className={`h-full w-full transition-opacity duration-700 ${state === "live" ? "opacity-100" : "opacity-0"}`} />
            {/* Ink pooled behind the copy so it stays readable over the city */}
            <div
                className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink)_22%,transparent_78%)] lg:bg-[linear-gradient(to_top,var(--color-ink)_12%,transparent_52%),linear-gradient(76deg,var(--color-ink)_4%,transparent_56%)]"
                style={{ opacity: "calc(0.92 - var(--dive, 0) * 3)" }}
            />
        </div>
    );
};
