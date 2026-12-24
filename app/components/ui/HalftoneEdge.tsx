import React, { useId } from "react";

interface HalftoneEdgeProps {
    /** CSS colour of the section the dots grow into */
    color: string;
    className?: string;
}

const ROWS = 7;
const CELL = 24;

/** Section seam: dots of the next section's ink swell until they merge into it. */
export const HalftoneEdge = ({ color, className = "" }: HalftoneEdgeProps) => {
    const id = useId();
    const height = ROWS * (CELL / 2);
    return (
        <svg aria-hidden="true" className={`pointer-events-none block w-full ${className}`} height={height} style={{ color }}>
            <defs>
                <pattern id={id} width={CELL} height={height} patternUnits="userSpaceOnUse">
                    {Array.from({ length: ROWS }, (_, row) => {
                        const r = 1.6 + (row / (ROWS - 1)) * 11.4;
                        const y = (row + 0.5) * (CELL / 2) + 3;
                        const xs = row % 2 ? [0, CELL] : [-CELL / 2, CELL / 2, CELL * 1.5];
                        return xs.map((x) => <circle key={`${row}-${x}`} cx={x} cy={y} r={r} fill="currentColor" />);
                    })}
                </pattern>
            </defs>
            <rect width="100%" height={height} fill={`url(#${id})`} />
        </svg>
    );
};
