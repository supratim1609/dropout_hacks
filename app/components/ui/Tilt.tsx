"use client";

import React, { useRef } from "react";

interface TiltProps {
    children: React.ReactNode;
    className?: string;
    max?: number;
}

/** Leans its content towards a mouse pointer. Touch and reduced-motion visitors get it flat. */
export const Tilt = ({ children, className = "", max = 9 }: TiltProps) => {
    const inner = useRef<HTMLDivElement>(null);

    const move = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse" || !inner.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5;
        const y = (e.clientY - box.top) / box.height - 0.5;
        inner.current.style.transform = `rotateX(${-y * max}deg) rotateY(${x * max}deg) translateZ(18px)`;
    };
    const reset = () => {
        if (inner.current) inner.current.style.transform = "";
    };

    return (
        <div className={className} style={{ perspective: 900 }} onPointerMove={move} onPointerLeave={reset}>
            <div ref={inner} className="h-full w-full transition-transform duration-300 ease-out">
                {children}
            </div>
        </div>
    );
};
