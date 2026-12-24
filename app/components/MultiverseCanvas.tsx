"use client";

import React, { useEffect, useRef } from "react";
import { useMultiverse } from "@/app/context/MultiverseContext";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
    colorIndex: number;
}

export const MultiverseCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const { dimension } = useMultiverse();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animationFrameId: number;
        let width = (canvas.width = window.innerWidth);
        let height = (canvas.height = window.innerHeight);

        const handleResize = () => {
            if (!canvas) return;
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        window.addEventListener("resize", handleResize);

        // Particle configuration
        const numParticles = Math.min(Math.floor((width * height) / 18000), 75);
        const particles: Particle[] = [];

        for (let i = 0; i < numParticles; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 2.2 + 0.8,
                alpha: Math.random() * 0.6 + 0.2,
                colorIndex: Math.random() > 0.5 ? 1 : 2
            });
        }

        const mouse = { x: -1000, y: -1000, targetX: -1000, targetY: -1000 };

        const handleMouseMove = (e: MouseEvent) => {
            mouse.targetX = e.clientX;
            mouse.targetY = e.clientY;
        };

        window.addEventListener("mousemove", handleMouseMove);

        const render = () => {
            ctx.clearRect(0, 0, width, height);

            // Smooth mouse interpolation
            mouse.x += (mouse.targetX - mouse.x) * 0.1;
            mouse.y += (mouse.targetY - mouse.y) * 0.1;

            const colorPrimary = dimension.colors.primary;
            const colorSecondary = dimension.colors.secondary;
            const maxConnectDist = 120;
            const maxMouseDist = 180;

            // Draw connecting web threads between nearby particles
            for (let i = 0; i < particles.length; i++) {
                const p1 = particles[i];

                // Connect to mouse if close
                const dxMouse = mouse.x - p1.x;
                const dyMouse = mouse.y - p1.y;
                const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

                if (distMouse < maxMouseDist) {
                    const mouseAlpha = (1 - distMouse / maxMouseDist) * 0.35;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = colorSecondary;
                    ctx.globalAlpha = mouseAlpha;
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    // Subtle magnetic attraction
                    p1.x += (dxMouse / distMouse) * 0.25;
                    p1.y += (dyMouse / distMouse) * 0.25;
                }

                // Connect to other particles
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxConnectDist) {
                        const alpha = (1 - dist / maxConnectDist) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = p1.colorIndex === 1 ? colorPrimary : colorSecondary;
                        ctx.globalAlpha = alpha;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                // Update particle positions
                p1.x += p1.vx;
                p1.y += p1.vy;

                // Wrap around edges
                if (p1.x < 0) p1.x = width;
                if (p1.x > width) p1.x = 0;
                if (p1.y < 0) p1.y = height;
                if (p1.y > height) p1.y = 0;

                // Draw particle node
                ctx.beginPath();
                ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2);
                ctx.fillStyle = p1.colorIndex === 1 ? colorPrimary : colorSecondary;
                ctx.globalAlpha = p1.alpha;
                ctx.fill();
            }

            ctx.globalAlpha = 1;
            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("mousemove", handleMouseMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, [dimension]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-[1] transition-opacity duration-700"
            style={{ opacity: 0.85 }}
        />
    );
};
