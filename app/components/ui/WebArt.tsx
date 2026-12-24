import React from "react";

interface WebArtProps {
    className?: string;
    spokes?: number;
    rings?: number;
    strokeWidth?: number;
}

const round = (n: number) => Math.round(n * 10) / 10;

/** The brand's orb web as line art, centred in a 1000x1000 box. Same geometry idea as the hero. */
export const WebArt = ({ className = "", spokes = 18, rings = 11, strokeWidth = 2.5 }: WebArtProps) => {
    const angles = Array.from({ length: spokes }, (_, i) => ((i + 0.22 * Math.sin(i * 12.9)) / spokes) * Math.PI * 2);
    const at = (a: number, r: number) => `${round(500 + Math.cos(a) * r)} ${round(500 + Math.sin(a) * r)}`;
    const radials = angles.map((a) => `M500 500L${at(a, 500)}`).join("");
    const spiral = Array.from({ length: rings }, (_, ring) =>
        angles
            .map((a, i) => {
                const last = i === spokes - 1;
                const b = angles[(i + 1) % spokes] + (last ? Math.PI * 2 : 0);
                const r = 26 + Math.pow(ring, 1.18) * 27;
                return `M${at(a, r)}Q${at((a + b) / 2, r * 0.86)} ${at(b, r)}`;
            })
            .join("")
    ).join("");
    return (
        <svg aria-hidden="true" viewBox="0 0 1000 1000" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={`pointer-events-none ${className}`}>
            <path d={radials + spiral} />
        </svg>
    );
};
