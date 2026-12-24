"use client";

import React, { useEffect, useRef } from "react";

const HOT = 'a, button, [role="button"], input, textarea, select, label, .cursor-pointer, [onclick]';
const BLADE = "M3 3 L35 18.5 L20.5 22.5 L14 36 Z";

/**
 * A web-printed blade whose tip is the exact click point. Two loose ink plates trail behind it and
 * split apart with speed; spider-sense fires over anything clickable.
 */
export const SpideyCursor = () => {
    const root = useRef<HTMLDivElement>(null);
    const plates = useRef<(SVGSVGElement | null)[]>([]);

    useEffect(() => {
        const el = root.current;
        if (!el) return;
        const page = document.documentElement;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const at = { x: 0, y: 0 };
        const lag = [{ x: 0, y: 0, pull: 26 }, { x: 0, y: 0, pull: 15 }];
        let frame = 0, last = 0;

        // Runs only while the plates are catching up
        const follow = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            let far = 0;
            lag.forEach((plate, i) => {
                const k = 1 - Math.exp(-dt * plate.pull);
                plate.x += (at.x - plate.x) * k;
                plate.y += (at.y - plate.y) * k;
                const [dx, dy] = [plate.x - at.x, plate.y - at.y];
                const reach = Math.hypot(dx, dy);
                far = Math.max(far, reach);
                const cap = reach > 46 ? 46 / reach : 1;
                const node = plates.current[i];
                if (node) node.style.transform = `translate3d(${(dx * cap).toFixed(1)}px, ${(dy * cap).toFixed(1)}px, 0)`;
            });
            frame = far > 0.2 ? requestAnimationFrame(follow) : 0;
        };

        const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") {
                // Fingers and pens do not need a pointer drawn under them
                delete page.dataset.cursor;
                return;
            }
            at.x = e.clientX;
            at.y = e.clientY;
            el.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
            if (!page.dataset.cursor) {
                page.dataset.cursor = "on";
                lag.forEach((plate) => Object.assign(plate, at));
            }
            if (!still && !frame) {
                last = performance.now();
                frame = requestAnimationFrame(follow);
            }
        };
        const over = (e: PointerEvent) => { el.dataset.hot = String(!!(e.target as Element).closest?.(HOT)); };
        const down = () => { el.dataset.down = "true"; };
        const up = () => { el.dataset.down = "false"; };
        const away = () => { delete page.dataset.cursor; };

        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerover", over, { passive: true });
        window.addEventListener("pointerdown", down, { passive: true });
        window.addEventListener("pointerup", up, { passive: true });
        page.addEventListener("pointerleave", away);
        return () => {
            cancelAnimationFrame(frame);
            delete page.dataset.cursor;
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerover", over);
            window.removeEventListener("pointerdown", down);
            window.removeEventListener("pointerup", up);
            page.removeEventListener("pointerleave", away);
        };
    }, []);

    return (
        <div ref={root} aria-hidden="true" className="cursor">
            {["var(--color-secondary)", "var(--color-accent)"].map((ink, i) => (
                <svg key={ink} ref={(n) => { plates.current[i] = n; }} viewBox="0 0 40 40" className="cursor-plate">
                    <path d={BLADE} fill={ink} />
                </svg>
            ))}
            <svg viewBox="0 0 40 40" className="cursor-blade">
                <path d={BLADE} fill="var(--color-primary)" stroke="#05060f" strokeWidth="6" strokeLinejoin="round" />
                <path d={BLADE} fill="var(--color-primary)" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
                <path d="M3 3 L27 20 M3 3 L20.5 22.5 M3 3 L16.5 30 M13 8 Q12.6 12.6 7.6 14.6 M20.5 11.6 Q18 18 10.4 23.4 M28 15.2 Q23 20 20.5 22.5" fill="none" stroke="#05060f" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <svg viewBox="-50 -50 100 100" className="cursor-sense">
                {[-172, -140, -108, -76, -204].map((turn, i) => (
                    <g key={turn} transform={`rotate(${turn})`} style={{ animationDelay: `${i * -90}ms` }}>
                        <path d="M19 0 l6 -5 l5 10 l6 -10 l5 7" stroke="#05060f" strokeWidth="10" />
                        <path d="M19 0 l6 -5 l5 10 l6 -10 l5 7" stroke="#fff" strokeWidth="4.5" />
                    </g>
                ))}
            </svg>
        </div>
    );
};
