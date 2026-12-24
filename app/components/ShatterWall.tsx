"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { TeamMember } from "../lib/googleSheets";
import { TEAM_FOCUS } from "../data/teamFocus";

const WORDS = [
    "BUILD", "SHIP", "CODE", "HACK", "DEBUG",
    "DEPLOY", "PUSH", "MERGE", "COMMIT", "FORK",
    "SPRINT", "MVP", "SHIP IT", "DEMO", "PITCH",
    "GRIND", "CAFFEINE", "3AM", "COMPILE", "EXECUTE",
];
const TONES = [
    "bg-primary text-[var(--on-primary)]",
    "bg-secondary text-ink",
    "bg-accent text-ink",
    "bg-paper text-ink",
];

type Point = [number, number];
interface Cell {
    path: string;
    x: number; y: number; w: number; h: number;
    /** Centroid inside the cell's own box */
    cx: number; cy: number;
    /** Direction and distance from the point of impact */
    dx: number; dy: number; far: number;
    poly: Point[];
}

const STEPS = 36;
const wobble = (n: number) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s) - 0.5;
};
const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

/** Break a w x h pane into 36 web cells: 6 at the point of impact, then 12, then 18 at the frame. */
const fracture = (w: number, h: number): Cell[] => {
    const hub: Point = [w * 0.5, h * 0.52];
    // Slide the spokes so that some land exactly on the four corners
    // and stretch the web to the pane, so tall and wide screens both get evenly sized shards
    const angles = Array.from({ length: STEPS }, (_, k) => {
        const even = ((k + 0.25 + wobble(k + 1) * 0.4) / STEPS) * Math.PI * 2;
        return (Math.atan2(Math.sin(even) * h, Math.cos(even) * w) + Math.PI * 2) % (Math.PI * 2);
    });
    ([[w, h], [0, h], [0, 0], [w, 0]] as Point[]).forEach(([px, py]) => {
        const a = (Math.atan2(py - hub[1], px - hub[0]) + Math.PI * 2) % (Math.PI * 2);
        const k = angles.reduce((best, v, i) => (Math.abs(v - a) < Math.abs(angles[best] - a) ? i : best), 0);
        angles[k] = a;
    });
    const edge = (k: number) => {
        const [c, s] = [Math.cos(angles[k]), Math.sin(angles[k])];
        const tx = Math.abs(c) < 1e-4 ? Infinity : (c > 0 ? w - hub[0] : hub[0]) / Math.abs(c);
        const ty = Math.abs(s) < 1e-4 ? Infinity : (s > 0 ? h - hub[1] : hub[1]) / Math.abs(s);
        return Math.min(tx, ty);
    };
    const ringAt = (ring: number, k: number): Point => {
        const i = ((k % STEPS) + STEPS) % STEPS;
        const reach = [0, 0.35 + wobble(i + 50) * 0.07, 0.68 + wobble(i + 90) * 0.07, 1][ring];
        return [hub[0] + Math.cos(angles[i]) * edge(i) * reach, hub[1] + Math.sin(angles[i]) * edge(i) * reach];
    };

    return [6, 12, 18].flatMap((count, ring) => {
        const span = STEPS / count;
        return Array.from({ length: count }, (_, c) => {
            const poly: Point[] = [];
            for (let k = 0; k <= span; k++) poly.push(ringAt(ring + 1, c * span + k));
            if (ring === 0) poly.push(hub);
            else for (let k = span; k >= 0; k--) poly.push(ringAt(ring, c * span + k));
            const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
            const x = Math.min(...xs), y = Math.min(...ys);
            let area = 0, mx = 0, my = 0;
            poly.forEach((p, i) => {
                const q = poly[(i + 1) % poly.length];
                const cross = p[0] * q[1] - q[0] * p[1];
                area += cross;
                mx += (p[0] + q[0]) * cross;
                my += (p[1] + q[1]) * cross;
            });
            const gx = mx / (3 * area), gy = my / (3 * area);
            const d = Math.hypot(gx - hub[0], gy - hub[1]) || 1;
            return {
                x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y,
                cx: gx - x, cy: gy - y,
                dx: (gx - hub[0]) / d, dy: (gy - hub[1]) / d, far: d / Math.hypot(w / 2, h / 2),
                poly: poly.map((p) => [p[0] - x, p[1] - y] as Point),
                path: `polygon(${poly.map((p) => `${(p[0] - x).toFixed(1)}px ${(p[1] - y).toFixed(1)}px`).join(",")})`,
            };
        });
    });
};

const inside = (poly: Point[], x: number, y: number) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [a, b] = [poly[i], poly[j]];
        if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
};

/** Largest type size at which the word still sits inside its shard. */
const fit = (cell: Cell, text: string) => {
    for (let size = 110; size > 12; size -= 3) {
        const hw = text.length * size * 0.225 + 9, hh = size * 0.4;
        if ([-1, -0.5, 0, 0.5, 1].every((u) => inside(cell.poly, cell.cx + hw * u, cell.cy - hh) && inside(cell.poly, cell.cx + hw * u, cell.cy + hh))) return size;
    }
    return 12;
};

/** Scale and place a photo so the face lands on the shard's centroid while the shard stays filled. */
const crop = (cell: Cell, image: string): React.CSSProperties => {
    const focus = TEAM_FOCUS[image.match(/\/team\/([\w-]+)\.\w+$/)?.[1] ?? ""];
    if (!focus) {
        const side = 2 * Math.max(cell.cx, cell.w - cell.cx, cell.cy, cell.h - cell.cy);
        return { left: cell.cx - side / 2, top: cell.cy - side / 2, width: side, height: side, objectPosition: "50% 22%" };
    }
    const [fx, fy, head, ratio] = focus;
    const width = Math.max(cell.w * 1.05, (cell.h * 1.05) / ratio, (Math.min(cell.w, cell.h) * 0.56) / (head * ratio));
    const height = width * ratio;
    const slide = (at: number, room: number) => Math.min(0, Math.max(room, at));
    return { left: slide(cell.cx - fx * width, cell.w - width), top: slide(cell.cy - fy * height, cell.h - height), width, height };
};

/** The poster that gets shattered. Printed once whole, and once in slices across the shards. */
const Poster = () => (
    <div className="absolute inset-0 flex items-center justify-center bg-accent text-ink">
        <div className="dots absolute inset-0 opacity-[0.13]" />
        <p className="display relative text-center text-[clamp(6.4rem,min(19vw,38svh),24rem)] leading-[0.8]">
            WHAT IS<br />DROPOUT<br className="lg:hidden" /> HACKS?
        </p>
    </div>
);

export const ShatterWall = ({ members, track }: { members: TeamMember[]; track: React.RefObject<HTMLElement | null> }) => {
    const router = useRouter();
    const stage = useRef<HTMLDivElement>(null);
    const wall = useRef<HTMLDivElement>(null);
    const whole = useRef<HTMLDivElement>(null);
    const shards = useRef<(HTMLElement | null)[]>([]);
    const [size, setSize] = useState<{ w: number; h: number } | null>(null);
    const cells = useMemo(() => (size ? fracture(size.w, size.h) : []), [size]);

    // Faces are spread evenly through the web, words fill the rest
    const slots = useMemo(() => {
        const list: (TeamMember | null)[] = Array(STEPS).fill(null);
        const crew = members.slice(0, STEPS);
        crew.forEach((m, i) => { list[Math.floor(((i + 0.5) * STEPS) / crew.length)] = m; });
        let word = 0;
        return list.map((member) => ({ member, word: member ? "" : WORDS[word++ % WORDS.length] }));
    }, [members]);

    useEffect(() => {
        const el = stage.current;
        if (!el) return;
        const sizes = new ResizeObserver(() =>
            setSize((old) => {
                const [w, h] = [el.clientWidth, el.clientHeight];
                // Phone toolbars nudge the height on every scroll: not worth a new fracture
                return old && old.w === w && Math.abs(old.h - h) < 90 ? old : { w, h };
            })
        );
        sizes.observe(el);
        return () => sizes.disconnect();
    }, []);

    useEffect(() => {
        const el = stage.current;
        if (!el || !size || !cells.length) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const wide = window.matchMedia("(min-width: 1024px)").matches;
        const lift = cells.map(() => 0);
        const mouse = { x: 0, y: 0, ex: 0, ey: 0, on: false };
        const wave = { x: 0, y: 0, t: 9 };
        let p = -1, frame = 0, last = performance.now(), time = 0;

        const goal = () => {
            const box = track.current?.getBoundingClientRect();
            if (still || !box) return 1;
            return Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)));
        };

        const draw = (dt: number) => {
            time += dt;
            wave.t += dt;
            p = p < 0 ? goal() : p + (goal() - p) * (1 - Math.exp(-dt * 8));
            mouse.ex += (mouse.x - mouse.ex) * (1 - Math.exp(-dt * 5));
            mouse.ey += (mouse.y - mouse.ey) * (1 - Math.exp(-dt * 5));

            // On phones the copy follows the wall instead of sharing the screen with it
            const settle = smooth(wide ? 0.54 : 0.7, wide ? 0.74 : 1, p);
            const boom = smooth(0.1, 0.22, p) * (1 - smooth(0.3, 0.52, p));
            if (whole.current) whole.current.style.visibility = p > 0.035 ? "hidden" : "visible";
            if (wall.current) {
                const x = wide ? settle * size.w * 0.225 : 0;
                const scale = 1 - settle * (wide ? 0.47 : 0.1) + boom * 0.05;
                const tiltY = settle * (wide ? 13 : 0) + mouse.ex * 9 * (0.35 + settle);
                const tiltX = settle * (wide ? 5 : 0) - mouse.ey * 7 * (0.35 + settle) + boom * 7;
                wall.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${(boom * -4 + settle * (wide ? -2 : 0)).toFixed(2)}deg)`;
            }
            const crack = smooth(0.03, 0.12, p);
            cells.forEach((cell, i) => {
                const node = shards.current[i];
                if (!node) return;
                const seed = wobble(i + 7);
                const start = 0.1 + cell.far * 0.2 + (seed + 0.5) * 0.06;
                const t = smooth(start, start + 0.17, p);
                const air = Math.sin(t * Math.PI);
                const gx = cell.x + cell.cx, gy = cell.y + cell.cy;
                // Shards rise under the pointer, and a click sends a ripple through the pane
                const near = mouse.on && t > 0.98 ? Math.max(0, 1 - Math.hypot((mouse.x * 0.5 + 0.5) * size.w - gx, (mouse.y * 0.5 + 0.5) * size.h - gy) / 260) : 0;
                lift[i] += (near * (1 - settle) - lift[i]) * (1 - Math.exp(-dt * 9));
                const ring = Math.hypot(gx - wave.x, gy - wave.y) - wave.t * 1100;
                const ripple = wave.t < 2 ? Math.exp(-(ring * ring) / 26000) * Math.exp(-wave.t * 1.3) : 0;
                const breathe = t * Math.sin(time * 1.1 + cell.far * 5 + i) * 7;
                const out = air * (30 + (seed + 0.5) * 130) + crack * (1 - t) * cell.far * 5;
                const z = air * (110 + (seed + 0.5) * 330) + lift[i] * 80 + ripple * 150 + breathe;
                const turn = t * 180 + ripple * 34 + crack * (1 - t) * seed * 9;
                const s = 1 - crack * 0.018 - t * 0.014;
                // The printed side is never seen again once a shard has turned
                (node.firstElementChild as HTMLElement).style.visibility = t > 0.8 ? "hidden" : "visible";
                node.style.transform = `translate3d(${(cell.dx * out).toFixed(1)}px, ${(cell.dy * out).toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${(air * seed * 90).toFixed(1)}deg) rotate3d(${(-cell.dy).toFixed(3)}, ${cell.dx.toFixed(3)}, 0, ${turn.toFixed(1)}deg) scale(${s.toFixed(4)})`;
            });
        };

        const loop = (now: number) => {
            draw(Math.min(0.05, (now - last) / 1000));
            last = now;
            frame = requestAnimationFrame(loop);
        };
        const seen = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            last = performance.now();
            if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
        });
        const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const box = el.getBoundingClientRect();
            mouse.x = ((e.clientX - box.left) / box.width) * 2 - 1;
            mouse.y = ((e.clientY - box.top) / box.height) * 2 - 1;
            mouse.on = true;
        };
        const leave = () => { mouse.on = false; mouse.x = mouse.y = 0; };
        const hit = (e: MouseEvent) => {
            const shard = (e.target as HTMLElement).closest<HTMLElement>("[data-shard]");
            const cell = shard && cells[Number(shard.dataset.shard)];
            if (!cell) return;
            Object.assign(wave, { x: cell.x + cell.cx, y: cell.y + cell.cy, t: 0 });
        };
        draw(0);
        seen.observe(el);
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        el.addEventListener("click", hit);
        return () => {
            cancelAnimationFrame(frame);
            seen.disconnect();
            window.removeEventListener("pointermove", move);
            document.documentElement.removeEventListener("pointerleave", leave);
            el.removeEventListener("click", hit);
        };
    }, [cells, size, track]);

    return (
        <div ref={stage} className="absolute inset-0" style={{ perspective: "1500px" }}>
            <div ref={wall} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                {size && cells.map((cell, i) => {
                    const { member, word } = slots[i];
                    const origin = `${cell.cx}px ${cell.cy}px`;
                    const Tag = member ? "button" : "div";
                    return (
                        <Tag
                            key={i}
                            ref={(n: HTMLElement | null) => { shards.current[i] = n; }}
                            data-shard={i}
                            aria-label={member?.name}
                            aria-hidden={member ? undefined : true}
                            onClick={member ? () => router.push("/team") : undefined}
                            className="group absolute block"
                            style={{ left: cell.x, top: cell.y, width: cell.w, height: cell.h, transformStyle: "preserve-3d", transformOrigin: origin }}
                        >
                            <span aria-hidden="true" className="absolute inset-0 block" style={{ clipPath: cell.path, backfaceVisibility: "hidden" }}>
                                <span className="absolute block" style={{ left: -cell.x, top: -cell.y, width: size.w, height: size.h }}><Poster /></span>
                            </span>
                            <span
                                className={`absolute inset-0 block overflow-hidden ${TONES[(i * 7 + (i >> 2)) % 4]}`}
                                style={{ clipPath: cell.path, backfaceVisibility: "hidden", transformOrigin: origin, transform: `rotate3d(${(-cell.dy).toFixed(3)}, ${cell.dx.toFixed(3)}, 0, 180deg)` }}
                            >
                                {member ? (
                                    <>
                                        <span aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 font-display text-7xl font-black" style={{ left: cell.cx, top: cell.cy }}>{member.name.charAt(0)}</span>
                                        {member.image && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={member.image}
                                                alt=""
                                                loading="lazy"
                                                draggable={false}
                                                referrerPolicy="no-referrer"
                                                className="absolute max-w-none object-cover contrast-110 transition-transform duration-500 ease-drop group-hover:scale-110"
                                                style={crop(cell, member.image)}
                                                onError={(e) => { e.currentTarget.style.display = "none"; }}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <span className="dots absolute inset-0 opacity-20" />
                                        <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display font-black leading-none" style={{ left: cell.cx, top: cell.cy, fontSize: fit(cell, word) }}>{word}</span>
                                    </>
                                )}
                            </span>
                        </Tag>
                    );
                })}
            </div>
            <div ref={whole} aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden"><Poster /></div>
        </div>
    );
};
