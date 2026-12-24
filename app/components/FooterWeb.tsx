"use client";

import React, { useEffect, useRef } from "react";

const SPOKES = 30;
const RINGS = 13;

/** A full-bleed web of springs. The pointer pushes strands aside; a click sends a shock through them. */
export const FooterWeb = ({ className = "" }: { className?: string }) => {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const area = canvas?.parentElement;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !area || !ctx) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const count = SPOKES * RINGS;
        const home = new Float32Array(count * 2);
        const pos = new Float32Array(count * 2);
        const vel = new Float32Array(count * 2);
        const mouse = { x: -9999, y: -9999 };
        let w = 0, h = 0, frame = 0;

        const layout = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * ratio;
            canvas.height = h * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            for (let s = 0; s < SPOKES; s++) {
                const a = ((s + 0.24 * Math.sin(s * 12.9)) / SPOKES) * Math.PI * 2;
                for (let r = 0; r < RINGS; r++) {
                    const reach = 0.03 + Math.pow(r / (RINGS - 1), 1.25) * 0.76 + 0.012 * Math.sin(s * 5.3 + r * 2.1);
                    const i = (s * RINGS + r) * 2;
                    home[i] = w / 2 + Math.cos(a) * reach * Math.max(w, h * 0.8);
                    home[i + 1] = h / 2 + Math.sin(a) * reach * Math.max(h, w * 0.6);
                }
            }
            pos.set(home);
            vel.fill(0);
            draw();
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = getComputedStyle(canvas).color;
            ctx.lineJoin = "round";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let s = 0; s < SPOKES; s++) {
                ctx.moveTo(w / 2, h / 2);
                for (let r = 0; r < RINGS; r++) ctx.lineTo(pos[(s * RINGS + r) * 2], pos[(s * RINGS + r) * 2 + 1]);
            }
            ctx.stroke();
            ctx.lineWidth = 1.75;
            ctx.beginPath();
            for (let r = 0; r < RINGS; r++) {
                for (let s = 0; s < SPOKES; s++) {
                    const a = (s * RINGS + r) * 2;
                    const b = (((s + 1) % SPOKES) * RINGS + r) * 2;
                    // Threads sag towards the hub
                    const cx = (pos[a] + pos[b]) / 2, cy = (pos[a + 1] + pos[b + 1]) / 2;
                    ctx.moveTo(pos[a], pos[a + 1]);
                    ctx.quadraticCurveTo(cx + (w / 2 - cx) * 0.13, cy + (h / 2 - cy) * 0.13, pos[b], pos[b + 1]);
                }
            }
            ctx.stroke();
        };

        const tick = () => {
            for (let i = 0; i < count * 2; i += 2) {
                const dx = pos[i] - mouse.x, dy = pos[i + 1] - mouse.y;
                const d = Math.hypot(dx, dy) || 1;
                const push = d < 190 ? Math.pow(1 - d / 190, 2) * 9 : 0;
                vel[i] = (vel[i] + (home[i] - pos[i]) * 0.07 + (dx / d) * push) * 0.88;
                vel[i + 1] = (vel[i + 1] + (home[i + 1] - pos[i + 1]) * 0.07 + (dy / d) * push) * 0.88;
                pos[i] += vel[i];
                pos[i + 1] += vel[i + 1];
            }
            draw();
            frame = requestAnimationFrame(tick);
        };

        const move = (e: PointerEvent) => {
            const box = canvas.getBoundingClientRect();
            mouse.x = e.clientX - box.left;
            mouse.y = e.clientY - box.top;
        };
        const leave = () => {
            mouse.x = mouse.y = -9999;
        };
        const shock = (e: PointerEvent) => {
            move(e);
            for (let i = 0; i < count * 2; i += 2) {
                const dx = pos[i] - mouse.x, dy = pos[i + 1] - mouse.y;
                const d = Math.hypot(dx, dy) || 1;
                const kick = 34 * Math.exp(-d / 260);
                vel[i] += (dx / d) * kick;
                vel[i + 1] += (dy / d) * kick;
            }
        };

        const sizes = new ResizeObserver(layout);
        sizes.observe(canvas);
        const seen = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
        });
        seen.observe(canvas);
        if (!still) {
            area.addEventListener("pointermove", move);
            area.addEventListener("pointerleave", leave);
            area.addEventListener("pointerdown", shock);
        }
        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            seen.disconnect();
            area.removeEventListener("pointermove", move);
            area.removeEventListener("pointerleave", leave);
            area.removeEventListener("pointerdown", shock);
        };
    }, []);

    return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};
