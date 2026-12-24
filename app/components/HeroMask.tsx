import React from "react";

/**
 * Six original helmets. Each is drawn as one half, mirrored for the other, so the two can slam shut on a face.
 * Units: the head is about 100 wide and 140 tall around 0,0.
 */
interface Inks { a: string; b: string; c: string }

const INK = "var(--color-ink)";
const SHELL = "M0-70C32-70 52-46 51-12C50 22 32 54 0 70Z";
const line = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: "round" as const };

const HALVES: ((p: Inks) => React.ReactNode)[] = [
    // Terminal: a screen for a face
    ({ a, b, c }) => (<>
        <rect x="44" y="-22" width="14" height="38" rx="4" fill={b} {...line} />
        <path d={SHELL} fill={a} {...line} />
        <path d="M0-70L13-68V-36H0Z" fill={b} />
        <path d="M0-36H30Q43-36 43-23V10Q43 25 28 25H0Z" fill={INK} />
        <path d="M9 38H27M7 47H20" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        <path className="mask-eye" d="M31-20L15-6L31 8" fill="none" stroke={c} strokeWidth="7.5" />
    </>),
    // Moth: feathered antennae and ringed lamps
    ({ a, b, c }) => (<>
        <path d="M11-62C14-86 28-99 47-101M16-80L31-76M23-91L39-86" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M11-62C14-86 28-99 47-101M16-80L31-76M23-91L39-86" fill="none" stroke={b} strokeWidth="4.5" strokeLinecap="round" />
        <path d={SHELL} fill={a} {...line} />
        <path d="M0 18L47 20C38 44 22 60 0 70Z" fill={b} {...line} />
        <path d="M0-70L15-67L0-32Z" fill={b} />
        <circle cx="25" cy="-9" r="20" fill={INK} />
        <g className="mask-eye"><circle cx="25" cy="-9" r="14.5" fill={c} /><circle cx="25" cy="-9" r="8" fill={INK} /><circle cx="25" cy="-9" r="3.5" fill={c} /></g>
    </>),
    // Fox
    ({ a, b, c }) => (<>
        <path d="M9-60L45-106L54-24Z" fill={a} {...line} />
        <path d="M25-60L42-87L46-44Z" fill={INK} />
        <path d={SHELL} fill={a} {...line} />
        <path d="M0 10L51-6C48 26 31 55 0 70Z" fill={b} {...line} />
        <path d="M0-70L9-68L0-18Z" fill={b} />
        <path d="M7-3L45-27L38 2Z" fill={INK} />
        <path className="mask-eye" d="M17-4L39-19L35-3Z" fill={c} />
        <path d="M0 40H12L0 55Z" fill={INK} />
    </>),
    // Equaliser: the eyes are sound bars
    ({ a, b, c }) => (<>
        <path d={SHELL} fill={a} {...line} />
        <path d="M0-70C24-70 41-58 48-38L0-44Z" fill={b} {...line} />
        <path d="M0-30H47V22H0Z" fill={INK} />
        <g className="mask-eye" fill={c}><rect x="3" y="-5" width="7" height="6" /><rect x="14" y="-17" width="7" height="28" /><rect x="25" y="-24" width="7" height="40" /><rect x="36" y="-11" width="7" height="17" /></g>
        <path d="M0 34H33L24 48H0Z" fill={b} />
    </>),
    // Prism: cut glass
    ({ a, b, c }) => (<>
        <path d="M0-74L36-60L54-14L40 34L0 74Z" fill={a} {...line} />
        <path d="M0-74L36-60L0-34Z" fill={b} />
        <path d="M36-60L54-14L24-24Z" fill={c} />
        <path d="M54-14L40 34L22 12Z" fill={b} />
        <path d="M0 74L40 34L0 26Z" fill={INK} />
        <path d="M0-34L36-60L24-24L54-14L22 12L40 34L0 26" fill="none" stroke={INK} strokeWidth="2.5" />
        <path d="M5-2L48-15L25 13Z" fill={INK} />
        <path className="mask-eye" d="M15-1L39-9L25 7Z" fill="var(--color-paper)" />
    </>),
    // Comet: one swept visor and a fin
    ({ a, b, c }) => (<>
        <path d="M0-98L13-64V-50H0Z" fill={b} {...line} />
        <path d={SHELL} fill={a} {...line} />
        <path d="M0-52L49-30V-44L30-64L0-70Z" fill={b} />
        <path d="M0-8L54-36L49 0L0 24Z" fill={INK} />
        <path className="mask-eye" d="M0 0L46-24L43-5L0 15Z" fill={c} />
        <path d="M0 40L30 28L20 52L0 66Z" fill={b} {...line} />
    </>),
];

const [P, S, A, W] = ["var(--color-primary)", "var(--color-secondary)", "var(--color-accent)", "var(--color-paper)"];
const INKS: Inks[] = [
    { a: S, b: W, c: A },
    { a: A, b: P, c: W },
    { a: W, b: S, c: P },
    { a: P, b: A, c: S },
];

export const HeroMask = ({ index, turn = 0 }: { index: number; turn?: number }) => {
    const Half = HALVES[index % HALVES.length];
    const inks = INKS[(index + Math.floor(index / HALVES.length)) % INKS.length];
    // A turned head pushes the seam sideways: the near half grows, the far one narrows
    const seam = turn * 20;
    return (
        <svg viewBox="-60 -110 120 190" aria-hidden="true" className="mask-turn block w-full overflow-visible">
            {[-1, 1].map((side) => (
                <g key={side} className={side < 0 ? "mask-half mask-left" : "mask-half mask-right"}>
                    <g transform={`translate(${seam} 0) scale(${side * (1 - (side * seam) / 50)} 1)`}>
                        {Half(inks)}
                        {side > 0 && <path d="M30-63C46-52 52-34 51-12C50 22 32 54 0 70C26 40 40 4 30-63Z" fill={INK} opacity="0.2" />}
                    </g>
                </g>
            ))}
        </svg>
    );
};
