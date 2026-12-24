"use client";

import React, { useEffect, useRef } from "react";

export interface Partner {
    name: string;
    logo: string;
    /** Panel colour, matched to the logo's own background */
    bg: string;
}

const BLANKS = 12;
const BLANK_TONES = [["var(--color-accent)", "var(--color-ink)"], ["var(--color-secondary)", "var(--color-ink)"], ["var(--color-paper)", "var(--color-ink)"], ["var(--color-ink)", "var(--color-accent)"]];

/** Partner panels circle the headline in 3D. Only the ring moves, so it costs one transform per frame. */
export const PartnerOrbit = ({ partners, children }: { partners: Partner[]; children: React.ReactNode }) => {
    const stage = useRef<HTMLDivElement>(null);
    const ring = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const el = stage.current;
        if (!el) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let angle = 0, spin = 0, frame = 0, last = 0, lastY = window.scrollY;
        let grab: number | null = null;

        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const y = window.scrollY;
            if (!still) spin += (y - lastY) * -0.035;
            lastY = y;
            spin = Math.max(-150, Math.min(150, spin * Math.exp(-dt * 2.4)));
            angle += (grab === null ? spin + (still ? 0 : -9) : 0) * dt;
            if (ring.current) ring.current.style.transform = `rotateX(var(--lean)) rotateY(${angle.toFixed(3)}deg)`;
            frame = requestAnimationFrame(tick);
        };
        const seen = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            last = performance.now();
            lastY = window.scrollY;
            if (entry.isIntersecting) frame = requestAnimationFrame(tick);
        });
        const down = (e: PointerEvent) => { grab = e.clientX; };
        const move = (e: PointerEvent) => {
            if (grab === null) return;
            const turn = (e.clientX - grab) * 0.13;
            angle += turn;
            spin = turn * 45;
            grab = e.clientX;
        };
        const up = () => { grab = null; };
        seen.observe(el);
        el.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
        return () => {
            cancelAnimationFrame(frame);
            seen.disconnect();
            el.removeEventListener("pointerdown", down);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
        };
    }, []);

    const panels: (Partner | null)[] = partners.length ? partners : Array(BLANKS).fill(null);

    return (
        <div ref={stage} className="orbit relative flex select-none items-center justify-center overflow-hidden">
            <div className="relative [transform-style:preserve-3d]" style={{ transform: "translateZ(calc(var(--r) * -0.5))" }}>
                <div className="relative [transform:translate(-50%,-92%)] left-1/2 w-max">{children}</div>
                <ul ref={ring} className="absolute left-1/2 top-0 h-0 w-0 [transform-style:preserve-3d] will-change-transform" style={{ transform: "rotateX(var(--lean))" }}>
                    {panels.map((partner, i) => (
                        <li key={partner?.name ?? i} aria-hidden={!partner} className="absolute [transform-style:preserve-3d]" style={{ transform: `rotateY(${(i * 360) / panels.length}deg) translateZ(var(--r))` }}>
                            {[false, true].map((inner) => (
                                <div
                                    key={String(inner)}
                                    aria-hidden={inner}
                                    className={`orbit-panel ${["cut-a", "cut-b", "cut-c"][i % 3]} absolute flex items-center justify-center [backface-visibility:hidden]`}
                                    style={{ background: partner?.bg ?? BLANK_TONES[i % 4][0], color: BLANK_TONES[i % 4][1], transform: `translate(-50%, -50%)${inner ? " rotateY(180deg)" : ""}` }}
                                >
                                    {/* Pre-sized WebP: nothing for the image optimiser to do */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    {partner && <img src={partner.logo} alt={inner ? "" : partner.name} loading="lazy" decoding="async" draggable={false} className="h-[82%] w-[82%] object-contain" />}
                                    {!partner && <span className="display text-[calc(var(--r)*0.2)]">?</span>}
                                    {inner && <span className="absolute inset-0 bg-ink/75" />}
                                </div>
                            ))}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
